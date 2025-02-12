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
import { Input, Space, Button, Dropdown, Table, Popover, ConfigProvider } from 'antd';
import { DownOutlined, UpOutlined, MoreOutlined } from '@ant-design/icons';
import useLocalStorage from '@/hooks/useLocalStorage';
import UploadConfigInfoModal from '@/components/UploadConfig';
import { sorterFirstAlphabet } from '@/tools/utils';
import Dayjs from 'dayjs';
import zhCN from 'antd/es/locale/zh_CN';
import '@/styles/rayService.less';

export default function RayJob() {
  const { Search } = Input;
  const history = useHistory();
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const onSearch = (value, _e, info) => console.log(info?.source, value);
  const [isShowConfig, setIsShowConfig] = useState(false);
  const [popOpen, setPopOpen] = useState(''); // 悬浮框是否展示
  const items = [
    {
      key: '1',
      label: <div onClick={() => goAddConig()}>新建配置</div>,
    },
    {
      key: '2',
      label: <div onClick={() => setIsJobUpload(true)}>上传配置</div>,
    },
  ];
  const [isJobUpload, setIsJobUpload] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys);
  };
  const goAddConig = () => {
    history.push('/RayJob/addConfig');
  };
  const rayJobColumns = [
    {
      title: 'Job ID',
      dataIndex: 'jobId',
      sorter: (a, b) => sorterFirstAlphabet(a.jobId, b.jobId),
      render: (_, record) => (
        <Space size="middle" >
          <Link to={{ pathname: `/RayJob/detail`, state: { name: record.jobId } }}>{record.jobId}</Link>
        </Space>
      ),
    },
    {
      title: 'Job名称',
      dataIndex: 'jobName',
      sorter: (a, b) => sorterFirstAlphabet(a.jobName, b.jobName),
    },
    {
      title: '集群名称',
      dataIndex: 'clusterName',
      sorter: (a, b) => sorterFirstAlphabet(a.clusterName, b.clusterName),
    },
    {
      title: '状态',
      dataIndex: 'status',
      sorter: (a, b) => sorterFirstAlphabet(a.status, b.status),
    },
    {
      title: '集群IP',
      dataIndex: 'clusterIp',
      sorter: (a, b) => sorterFirstAlphabet(a.clusterIp, b.clusterIp),
    },
    {
      title: '创建人       ',
      dataIndex: 'creator',
    },
    {
      title: '创建时间',
      dataIndex: 'creatTime',
      sorter: (a, b) => sorterFirstAlphabet(a.creatTime, b.creatTime),
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      sorter: (a, b) => sorterFirstAlphabet(a.updateTime, b.updateTime),
    },
    {
      title: '操作',
      width: 120,
      key: 'handle',
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Popover placement="bottom" getPopupContainer={() => document.getElementById('rayServiceTable')}
            content={
              <div className="pop_modal">
                <Button type="link">终止</Button>
                <Button type="link">删除</Button>
              </div>
            }
            trigger="click"
            open={popOpen === record.jobId}
            onOpenChange={newOpen => newOpen ? setPopOpen(record.jobId) : setPopOpen('')}>
            <MoreOutlined className={`common_antd_icon`} />
          </Popover>
        </Space>
      ),
    },
  ];
  const rayJobDataSource = [
    {
      jobId: '222',
      jobName: '222',
      clusterName:'222',
      status: 'active',
      clusterIp: '123.123.12',
      creator: 'admin',
      creatTime: '2024/01/02',
      updateTime: '2024/01/02',
    },
    {
      jobId: '2',
      jobName: '2',
      clusterName:'222',
      status: 'active',
      clusterIp: '123.123.12',
      creator: 'admin',
      creatTime: '2024/01/02',
      updateTime: '2024/01/02',
    },
  ]
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };
  const handleChangeConfig = (open) => {
    // 展示创建下拉菜单
    setIsShowConfig(open);
  };
  const cancelFnUpload = () => {
    // 关闭上传配置弹窗
    setIsJobUpload(false);
  };
  const getJobUpload = (data) => {
    // 获取上传配置文件
    console.log(data)
  };
  useEffect(() => {
  }, [currentTheme]);
  return <div className="child_content">
    <BreadCrumbCom className="create_bread" items={[
      { title: 'Ray',  path: `/` },
      { title: 'RayJob', path: `/RayJob` },
    ]} />
    <div className="service_content">
      <div className="service_table">
        <div className="service_table_top">
          <Search
            placeholder="请输入名称"
            allowClear
            onSearch={onSearch}
            style={{ width: 200 }}
          />
          <div>
            <Dropdown
              menu={{ items }}
              open={isShowConfig}
              onOpenChange={handleChangeConfig}
              placement="bottom"
            >
              <Button className='primary_btn'>创建{isShowConfig ? <UpOutlined /> : <DownOutlined />} </Button>
            </Dropdown>
            <Button className='cancel_btn ml16'>启动</Button>
            <Button className='cancel_btn ml16'>终止</Button>
            <Button className='cancel_btn ml16'>删除</Button>
          </div>
        </div>
        <ConfigProvider locale={zhCN}>
          <Table id='rayServiceTable' rowSelection={rowSelection} columns={rayJobColumns} dataSource={rayJobDataSource} />
        </ConfigProvider>
      </div>
    </div>
    <UploadConfigInfoModal
      open={isJobUpload}
      title={'上传配置'}
      cancelText={'取消'}
      cancelFn={cancelFnUpload}
      confirmText={'上传并部署'}
      uploadText={'选择文件'}
      downloadText={'下载RayJob模版'}
      uploadtip={'文件最大限制1M，支持上传yaml格式。'}
      size={1}
      type={'yaml'}
      propsServiceUpload={getJobUpload}
    />
  </div>;
}