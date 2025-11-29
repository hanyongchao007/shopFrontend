// 验证码验证调试脚本
const { sendCode, verifyCode } = require('./src/api/auth.js');

// 测试手机号和验证码
const testPhone = '13800138000'; // 请替换为实际的测试手机号
const testCode = '123456'; // 请替换为实际的验证码

async function testAuth() {
  console.log('=== 开始验证码验证测试 ===');
  
  try {
    // 1. 测试发送验证码
    console.log('1. 发送验证码...');
    const sendResult = await sendCode(testPhone);
    console.log('发送验证码结果:', sendResult);
    
    // 等待几秒钟让验证码有时间发送和保存
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // 2. 测试验证码验证
    console.log('2. 验证验证码...');
    const verifyResult = await verifyCode(testPhone, testCode);
    console.log('验证码验证结果:', verifyResult);
    
    console.log('=== 测试完成 ===');
    
  } catch (error) {
    console.error('测试失败:', error.message);
    console.error('错误详情:', error);
  }
}

// 如果需要在微信小程序中运行，需要调整为微信小程序的格式
// 这里提供一个在小程序开发者工具中运行的版本

// 在小程序中的测试函数
function testAuthInWeChat() {
  console.log('=== 小程序验证码验证测试 ===');
  
  // 发送验证码
  wx.request({
    url: 'http://localhost:8080/api/auth/sendCode',
    method: 'POST',
    header: {
      'Content-Type': 'application/json'
    },
    data: {
      phoneNumber: testPhone
    },
    success: (res) => {
      console.log('发送验证码响应:', res);
      
      if (res.statusCode === 200) {
        console.log('验证码发送成功');
        
        // 验证验证码
        wx.request({
          url: 'http://localhost:8080/api/auth/verify',
          method: 'POST',
          header: {
            'Content-Type': 'application/json'
          },
          data: {
            phoneNumber: testPhone,
            code: testCode
          },
          success: (verifyRes) => {
            console.log('验证验证码响应:', verifyRes);
            
            if (verifyRes.statusCode === 200) {
              console.log('验证码验证成功');
            } else {
              console.error('验证码验证失败:', verifyRes.data);
            }
          },
          fail: (err) => {
            console.error('验证验证码请求失败:', err);
          }
        });
        
      } else {
        console.error('验证码发送失败:', res.data);
      }
    },
    fail: (err) => {
      console.error('发送验证码请求失败:', err);
    }
  });
}

module.exports = { testAuth, testAuthInWeChat };