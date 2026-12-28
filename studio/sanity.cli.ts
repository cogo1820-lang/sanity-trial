import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'deoat4mk',
    dataset: 'production'
  },
deployment: {
  autoUpdates: true,
  appId: 'c80377alz585thr9l5o443jx',
},
})
