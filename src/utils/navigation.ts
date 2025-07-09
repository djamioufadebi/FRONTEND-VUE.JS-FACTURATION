import { useRoute } from 'vue-router'

export const isActiveRoute = (path: string) => {
  const route = useRoute()
  return route.path === path || route.path.startsWith(path + '/')
}