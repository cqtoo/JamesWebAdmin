const request = require('@/utils/request')

export function getUsers() {
  return request.get('/users')
}

export function createUser(username, password) {
  return request.put(`/users/${username}`, { password })
}

export function deleteUser(username) {
  return request.delete(`/users/${username}`)
}

export function updateUserPassword(username, password) {
  return request.patch(`/users/${username}`, { password })
}

export function getUserMailboxes(username) {
  return request.get(`/users/${username}/mailboxes`)
}

export function createUserMailbox(username, mailbox) {
  return request.put(`/users/${username}/mailboxes/${mailbox}`)
}

export function deleteUserMailbox(username, mailbox) {
  return request.delete(`/users/${username}/mailboxes/${mailbox}`)
}

export function deleteAllUserMailboxes(username) {
  return request.delete(`/users/${username}/mailboxes`)
}
