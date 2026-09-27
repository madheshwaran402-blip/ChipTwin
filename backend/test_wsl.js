import { execFile } from 'child_process'

execFile('wsl', ['-e', 'bash', '-c', 'cd ~/OpenLane && ls designs/'], (error, stdout, stderr) => {
  if (error) {
    console.error('Failed:', error, stderr)
    return
  }
  console.log('WSL output:', stdout)
})