import { spawnSync } from 'node:child_process'
import process from 'node:process'

function runGit(args) {
  const result = spawnSync('git', args, { encoding: 'utf8' })
  if (result.error) {
    console.error(`Could not run git: ${result.error.message}`)
    process.exit(1)
  }
  if (result.status !== 0) {
    process.stderr.write(result.stderr || 'Git command failed.\n')
    process.exit(result.status || 1)
  }
  return result.stdout.trim()
}

const branch = runGit(['branch', '--show-current'])
if (branch !== 'main') {
  console.error('Deploy from main. Merge or switch to main before deploying.')
  process.exit(1)
}

if (runGit(['status', '--porcelain'])) {
  console.error(
    'Commit your changes first. GitHub Actions builds and publishes committed changes from main.',
  )
  process.exit(1)
}

const pushArgs = ['push', 'origin', 'main']
if (process.argv.includes('--dry-run')) pushArgs.push('--dry-run')

const push = spawnSync('git', pushArgs, { stdio: 'inherit' })
if (push.error) {
  console.error(`Could not push to origin: ${push.error.message}`)
  process.exitCode = 1
} else {
  process.exitCode = push.status ?? 1
}
