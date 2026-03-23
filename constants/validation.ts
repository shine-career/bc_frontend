/**
 * 表单验证相关常量
 * 
 * 验证函数定义在 lib/validation.ts 中
 * 这里定义验证规则的集合
 */

import {
  validateEmail,
  validatePassword,
  validateUsername,
  validateTelegram,
  validateReferralCode,
} from "@/lib/validation";

// 通用验证规则
export const VALIDATION_RULES = {
  email: validateEmail,
  password: validatePassword,
  username: validateUsername,
  telegram: validateTelegram,
  referralCode: validateReferralCode,
} as const;

// 为了向后兼容，也导出为 validationRules
export const validationRules = VALIDATION_RULES;
