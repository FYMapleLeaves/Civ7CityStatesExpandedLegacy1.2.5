


export const ml_ContainsString = (arr, searchString) => {
    return arr.includes(searchString);
}


export const ml_HexToHexInteger = (hexStr) => {
  // 移除#号
  const cleanHex = hexStr.replace('#', '');
  
  // 解析RGB分量 (两位一组)
  const r = parseInt(cleanHex.substring(0, 2), 16); // 红色分量
  const g = parseInt(cleanHex.substring(2, 4), 16); // 绿色分量
  const b = parseInt(cleanHex.substring(4, 6), 16); // 蓝色分量
  
  // 设置alpha通道为完全不透明(0xFF)，也可根据需要调整
  // const alpha = 0xFF;
  // const alpha = 0x80;
  const alpha = 0xAA;
  
  // 组合为32位十六进制整数 (ARGB顺序)
  const hexInteger = (alpha << 24) | (r << 16) | (g << 8) | b;
  
  return hexInteger;
}

export const ml_hexToRgb = (hex) => {
    // 移除可能存在的#号
    hex = hex.replace(/^#/, '');
    
    // 处理3位短格式（如#f00 → #ff0000）
    if (hex.length === 3) {
        hex = hex.split('').map(char => char + char).join('');
    }
    
    // 验证格式是否正确（6位十六进制）
    if (!/^[0-9A-Fa-f]{6}$/.test(hex)) {
        throw new Error('无效的十六进制颜色格式');
    }
    
    // 解析RGB分量（16进制转10进制）
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    // 返回RGB格式字符串
    return `rgb(${r}, ${g}, ${b})`;
}