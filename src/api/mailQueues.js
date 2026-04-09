const request = require('@/utils/request')

export function getMailQueues() {
  return request.get('/mailQueues')
}

export function getMailQueueDetails(queueName) {
  return request.get(`/mailQueues/${queueName}`)
}

export function listMailsInQueue(queueName, params) {
  return request.get(`/mailQueues/${queueName}/mails`, { params })
}

export function deleteMailsInQueue(queueName, params) {
  return request.delete(`/mailQueues/${queueName}/mails`, { params })
}

export function flushMailQueue(queueName, params) {
  return request.patch(`/mailQueues/${queueName}`, null, { params })
}
