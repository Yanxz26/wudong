import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import App from './App';
import './styles/global.less';

// 设置 dayjs 中文本地化（DatePicker / RangePicker 依赖）
dayjs.locale('zh-cn');

// 乌东文旅主题配置
const theme = {
  token: {
    colorPrimary: '#1F5FA8',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#E85D2F',
    colorInfo: '#1F5FA8',
    borderRadius: 8,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif',
  },
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN} theme={theme}>
      <App />
    </ConfigProvider>
  </React.StrictMode>
);
