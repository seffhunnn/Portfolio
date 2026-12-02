import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  return {
    plugins: [
      react(),
      // Dev-only plugin: serves /api/github-contributions without Vercel CLI
      {
        name: 'github-contributions-api',
        configureServer(server) {
          server.middlewares.use('/api/github-contributions', async (req, res) => {
            if (req.method !== 'GET') {
              res.writeHead(405, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: 'Method not allowed' }))
              return
            }

            // Reload .env on each request in dev so token updates apply immediately
            const env = loadEnv(mode, process.cwd(), '')
            const token = (env.GITHUB_TOKEN || process.env.GITHUB_TOKEN || '').trim()
            const username = (env.GITHUB_USERNAME || process.env.GITHUB_USERNAME || 'seffhunnn').trim()

            if (
              !token ||
              token === 'your_github_token_here' ||
              token === 'your_github_personal_access_token_here'
            ) {
              res.writeHead(500, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: 'GITHUB_TOKEN not configured in .env' }))
              return
            }

            const query = `
              query($username: String!) {
                user(login: $username) {
                  contributionsCollection {
                    restrictedContributionsCount
                    hasAnyRestrictedContributions
                    contributionCalendar {
                      totalContributions
                      weeks {
                        contributionDays {
                          contributionCount
                          date
                          weekday
                        }
                      }
                      months {
                        name
                        firstDay
                        totalWeeks
                      }
                    }
                  }
                }
              }
            `

            try {
              const ghRes = await fetch('https://api.github.com/graphql', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`,
                  'User-Agent': 'portfolio-contributions-widget',
                },
                body: JSON.stringify({ query, variables: { username } }),
              })

              if (!ghRes.ok) {
                const text = await ghRes.text()
                console.error('GitHub API error:', ghRes.status, text)
                res.writeHead(502, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ error: `GitHub API request failed (${ghRes.status})` }))
                return
              }

              const data = await ghRes.json()

              if (data.errors) {
                res.writeHead(502, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ error: 'GitHub GraphQL error', details: data.errors }))
                return
              }

              const collection = data?.data?.user?.contributionsCollection
              const calendar = collection?.contributionCalendar
              if (
                !calendar ||
                typeof calendar.totalContributions !== 'number' ||
                !Array.isArray(calendar.weeks)
              ) {
                res.writeHead(502, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ error: 'Unexpected response shape' }))
                return
              }

              res.writeHead(200, {
                'Content-Type': 'application/json',
                'Cache-Control': 'no-store',
              })
              res.end(JSON.stringify({
                totalContributions: calendar.totalContributions,
                restrictedContributionsCount: collection.restrictedContributionsCount ?? 0,
                hasAnyRestrictedContributions: Boolean(collection.hasAnyRestrictedContributions),
                weeks: calendar.weeks,
                months: calendar.months,
              }))
            } catch (err) {
              res.writeHead(500, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: err.message }))
            }
          })
        },
      },
    ],
    css: {
      postcss: './postcss.config.js',
    },
  }
})

