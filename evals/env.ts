import { config } from 'dotenv'

// Same as the app's npm scripts: .env wins over a stale ANTHROPIC_API_KEY in the shell.
config({ override: true, quiet: true })
