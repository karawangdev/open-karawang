import { onRequest as __api_v1___route___js_onRequest } from "/Users/mac/Developer/KarawangDev/open-karawang/functions/api/v1/[[route]].js"

export const routes = [
    {
      routePath: "/api/v1/:route*",
      mountPath: "/api/v1",
      method: "",
      middlewares: [],
      modules: [__api_v1___route___js_onRequest],
    },
  ]