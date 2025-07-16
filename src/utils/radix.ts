const RADIX_UNIT = {
  'm': 1000000,
  'w': 10000,
  'k': 1000,
}

export class Radix {
  // 将10000转换为10k
  static acronym(value: string, unit: keyof typeof RADIX_UNIT) {
    const num = parseInt(value);
    if (num >= RADIX_UNIT[unit]) {
      // 向下取整，保留一位小数
      const result = Math.floor(num / RADIX_UNIT[unit] * 10) / 10;
      return result.toFixed(1) + unit;
    }
    return value;
  }

  // 递归每个单位，找到最接近的单位
  static nearestAcronym(value: string) {
    const num = parseInt(value);
    
    // 按照从大到小的顺序检查单位
    const units = ['m', 'w', 'k'] as const;
    
    for (const unit of units) {
      if (num >= RADIX_UNIT[unit]) {
        // 向下取整，保留一位小数
        const result = Math.floor(num / RADIX_UNIT[unit] * 10) / 10;
        return result.toFixed(1) + unit;
      }
    }
    
    // 如果都不满足，返回原值
    return value;
  }
}