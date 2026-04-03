/**
 * 自动截图脚本
 * 生成全国 + 34个省份共35张地图截图
 *
 * 使用方法：
 * 1. 安装依赖：npm install puppeteer
 * 2. 运行脚本：node screenshot.js
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

// 省份数据
const provinces = [
    { name: '全国', code: 'china', adcode: 100000 },
    { name: '北京', code: 'beijing', adcode: 110000 },
    { name: '天津', code: 'tianjin', adcode: 120000 },
    { name: '河北', code: 'hebei', adcode: 130000 },
    { name: '山西', code: 'shanxi', adcode: 140000 },
    { name: '内蒙古', code: 'neimenggu', adcode: 150000 },
    { name: '辽宁', code: 'liaoning', adcode: 210000 },
    { name: '吉林', code: 'jilin', adcode: 220000 },
    { name: '黑龙江', code: 'heilongjiang', adcode: 230000 },
    { name: '上海', code: 'shanghai', adcode: 310000 },
    { name: '江苏', code: 'jiangsu', adcode: 320000 },
    { name: '浙江', code: 'zhejiang', adcode: 330000 },
    { name: '安徽', code: 'anhui', adcode: 340000 },
    { name: '福建', code: 'fujian', adcode: 350000 },
    { name: '江西', code: 'jiangxi', adcode: 360000 },
    { name: '山东', code: 'shandong', adcode: 370000 },
    { name: '河南', code: 'henan', adcode: 410000 },
    { name: '湖北', code: 'hubei', adcode: 420000 },
    { name: '湖南', code: 'hunan', adcode: 430000 },
    { name: '广东', code: 'guangdong', adcode: 440000 },
    { name: '广西', code: 'guangxi', adcode: 450000 },
    { name: '海南', code: 'hainan', adcode: 460000 },
    { name: '重庆', code: 'chongqing', adcode: 500000 },
    { name: '四川', code: 'sichuan', adcode: 510000 },
    { name: '贵州', code: 'guizhou', adcode: 520000 },
    { name: '云南', code: 'yunnan', adcode: 530000 },
    { name: '西藏', code: 'xizang', adcode: 540000 },
    { name: '陕西', code: 'shaanxi', adcode: 610000 },
    { name: '甘肃', code: 'gansu', adcode: 620000 },
    { name: '青海', code: 'qinghai', adcode: 630000 },
    { name: '宁夏', code: 'ningxia', adcode: 640000 },
    { name: '新疆', code: 'xinjiang', adcode: 650000 },
    { name: '台湾', code: 'taiwan', adcode: 710000 },
    { name: '香港', code: 'hongkong', adcode: 810000 },
    { name: '澳门', code: 'aomen', adcode: 820000 }
];

// 配置
const config = {
    htmlPath: 'file:///' + path.resolve(__dirname, 'index.html').replace(/\\/g, '/'),
    outputDir: path.resolve(__dirname, 'screenshots'),
    viewport: { width: 1920, height: 1080 },
    delay: 2000 // 每个省份截图前的等待时间（毫秒）
};

// 创建输出目录
if (!fs.existsSync(config.outputDir)) {
    fs.mkdirSync(config.outputDir, { recursive: true });
}

async function takeScreenshots() {
    console.log('启动浏览器...');
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport(config.viewport);

    console.log('加载页面...');
    await page.goto(config.htmlPath, { waitUntil: 'networkidle2' });

    // 等待地图加载
    await page.waitForSelector('#map-container canvas', { timeout: 30000 });
    await page.waitForTimeout(3000);

    console.log(`开始截图，共 ${provinces.length} 张...`);

    for (let i = 0; i < provinces.length; i++) {
        const province = provinces[i];
        const fileName = `${String(i + 1).padStart(2, '0')}_${province.code}.png`;
        const filePath = path.join(config.outputDir, fileName);

        console.log(`[${i + 1}/${provinces.length}] 截取: ${province.name}`);

        try {
            // 点击对应省份
            if (province.code === 'china') {
                // 重置到全国视图
                await page.evaluate(() => {
                    window.resetView && window.resetView();
                });
            } else {
                // 点击省份列表项
                await page.evaluate((code) => {
                    const li = document.querySelector(`li[data-province="${code}"]`);
                    if (li) li.click();
                }, province.code);
            }

            // 等待地图渲染
            await page.waitForTimeout(config.delay);

            // 截取地图容器
            const mapContainer = await page.$('#map-container');
            await mapContainer.screenshot({
                path: filePath,
                type: 'png'
            });

            console.log(`  ✓ 已保存: ${fileName}`);
        } catch (error) {
            console.error(`  ✗ 截图失败: ${province.name}`, error.message);
        }
    }

    await browser.close();
    console.log(`\n完成！截图已保存到: ${config.outputDir}`);
}

// 运行
takeScreenshots().catch(console.error);
