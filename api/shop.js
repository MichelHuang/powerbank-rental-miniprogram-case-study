import request from '@/utils/request'

export function getShopList(params, data) {
  return request('/api/store/listStoreByNear', 'POST', data, params)
}

// 提交反馈
export function createFeedBack(data) {
  return request('/api/feedback/addFeedback', 'POST', data)
}

// 文件上传
export function uploadFile(data) {
  return request('/file/upload', 'POST', data)
}