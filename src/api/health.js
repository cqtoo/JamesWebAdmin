const request = require('@/utils/request')

export function getHealthCheck() {
  return request.get('/healthcheck')
}

export function getHealthCheckComponent(component) {
  return request.get(`/healthcheck/checks/${component}`)
}
