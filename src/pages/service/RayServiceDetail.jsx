/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import BreadCrumbCom from '@/components/BreadCrumbCom';
import { containerRouterPrefix, ResponseCode } from '@/common/constants';
import { useHistory, Link } from 'inula-router';
import { useCallback, useEffect, useState } from 'openinula';
import { Input, Space, Button, Dropdown, Table, Popover, Tabs, ConfigProvider } from 'antd';
import { DownOutlined, UpOutlined } from '@ant-design/icons';
import useLocalStorage from '@/hooks/useLocalStorage';
import Dayjs from 'dayjs';
import zhCN from 'antd/es/locale/zh_CN';
import '@/styles/rayServiceDetail.less';
import Detail from '@/pages/service/detailComponent/Detail';
import Yaml from '@/pages/service/detailComponent/Yaml';
import Log from '@/pages/service/detailComponent/Log';
export default function RayServiceDetail() {
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [isShowServiceDetailOperation, setIsShowServiceDetailOperation] = useState(false);
  const items = [
    {
      key: '1',
      label: <div>终止</div>,
    },
    {
      key: '2',
      label: <div>删除</div>,
    },
  ];
  const detailTabItems = [
    {
      key: '1',
      label: '详情',
      children: <Detail />,
    },
    {
      key: '2',
      label: 'YAML',
      children: <Yaml />,
    },
    {
      key: '3',
      label: '日志',
      children: <Log />,
    },
  ];
  const handleServiceDetailOperation = (open) => {
    // 展示创建下拉菜单
    setIsShowServiceDetailOperation(open);
  };
  useEffect(() => {
  }, [currentTheme]);
  return <div className="child_content service_detail">
    <BreadCrumbCom className="create_bread" items={[
      { title: 'Ray', disabled: true },
      { title: 'RayService', path: `/RayService` },
      { title: '详情', path: `/detail` },
    ]} />
    <div>
      <div className="service_detail_top">
        <div className="service_detail_top_title_btn">
          <p className='service_detail_top_title'>test-rayservice</p>
          <div>
            <Dropdown
              menu={{ items }}
              open={isShowServiceDetailOperation}
              onOpenChange={handleServiceDetailOperation}
              placement="bottom"
            >
              <Button className='primary_btn'>操作{isShowServiceDetailOperation ? <UpOutlined /> : <DownOutlined />} </Button>
            </Dropdown>
          </div>
        </div>
      </div>
      <Tabs defaultActiveKey="1" items={detailTabItems} />
    </div>
  </div>;
}