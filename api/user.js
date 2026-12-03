import request from '@/utils/request'
// 查询账户下优惠券列表
export function getCouponInfo(userId, status) {
  return request('/api/coupon/listCoupon', 'GET', { userId, status })
}

// 领取优惠券
export function clickCoupon() {
   return request('/api/coupon/getNewComeCoupon', 'GET')
}

// 查询是否领取新人优惠券
export function checkBeginnerCoupon() {
   return request('/api/coupon/newComeCouponNotPick', 'GET')
}

// 获取用户信息
export function getUserInfo() {
  return request('/system/user/', 'GET')
}

// 获取验证码
export function getSmsCode(phoneNumber) {
  return request('/api/joinUs/sendSmsCode', 'GET', { phoneNumber })
}

// 新增加盟表单
export function joinUs(data) {
  return request('/api/joinUs/submit', 'POST', data)
}