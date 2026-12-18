import {compare} from './benchmark.mjs'
self.onmessage = ({data}) => {
  try {
    const report = compare(data, progress=>postMessage({progress}))
    postMessage({report})
  } catch { postMessage({failed:true}) }
  finally { self.close() }
}
