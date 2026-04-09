const request = require('@/utils/request')

export function getDomains() {
  return request.get('/domains')
}

export function createDomain(domain) {
  return request.put(`/domains/${domain}`)
}

export function deleteDomain(domain) {
  return request.delete(`/domains/${domain}`)
}

export function getDomainAliases(domain) {
  return request.get(`/domains/${domain}/aliases`)
}

export function addDomainAlias(domain, alias) {
  return request.put(`/domains/${domain}/aliases/${alias}`)
}

export function removeDomainAlias(domain, alias) {
  return request.delete(`/domains/${domain}/aliases/${alias}`)
}
