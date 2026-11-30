export function apiError(service, target, url, status, reason) {
  const error = new Error(`${service} · ${target} · ${status == null ? 'HTTP 응답 없음' : `HTTP ${status}`} · ${reason}`)
  error.name = 'ApiError'
  error.target = target
  error.url = String(url)
  error.status = status
  return error
}

export async function requestJson(url, { signal, service, target }) {
  let response
  try {
    response = await fetch(url, { signal })
  } catch (error) {
    const reason = signal?.aborted || error.name === 'AbortError' || error.name === 'TimeoutError'
      ? '요청 시간 초과 또는 취소'
      : `네트워크 오류: ${error.message}`
    throw apiError(service, target, url, null, reason)
  }
  let data
  try {
    data = await response.json()
  } catch {
    throw apiError(service, target, url, response.status,
      response.ok ? 'JSON 응답 형식 오류' : (response.statusText || '서버 요청 실패'))
  }
  if (!response.ok || data?.error === true) {
    throw apiError(service, target, url, response.status,
      typeof data?.reason === 'string' ? data.reason : (response.statusText || '서버 요청 실패'))
  }
  return data
}
