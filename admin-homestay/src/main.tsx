import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import App from './App';
import './styles/global.less';

dayjs.locale('zh-cn');

// 乌东文旅管理后台 — 高端主题
const theme = {
  token: {
    colorPrimary: '#1F5FA8',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#E85D2F',
    colorInfo: '#1F5FA8',
    colorTextBase: '#1a1a2e',
    colorBgBase: '#f0f2f5',
    borderRadius: 8,
    borderRadiusLG: 12,
    fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
    fontSize: 14,
    controlHeight: 36,
    lineHeight: 1.6,
    wireframe: false,
  },
  components: {
    Layout: {
      headerBg: '#ffffff',
      siderBg: '#001529',
      triggerBg: '#001529',
      triggerColor: '#ffffff',
    },
    Menu: {
      darkItemBg: '#001529',
      darkSubMenuItemBg: '#000c17',
      darkItemSelectedBg: '#1F5FA8',
      darkItemHoverBg: 'rgba(31, 95, 168, 0.3)',
      itemBorderRadius: 6,
      itemMarginInline: 8,
    },
    Table: {
      headerBg: '#fafbfc',
      headerBorderRadius: 8,
      cellPaddingBlock: 12,
      cellPaddingInline: 16,
    },
    Card: {
      paddingLG: 20,
      borderRadiusLG: 12,
    },
    Button: {
      borderRadius: 6,
      controlHeight: 36,
    },
    Statistic: {
      titleFontSize: 13,
      contentFontSize: 28,
    },
    Tag: {
      borderRadiusSM: 4,
    },
  },
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN} theme={theme}>
      <App />
    </ConfigProvider>
  </React.StrictMode>
);
