/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import { containerRouterPrefix, ResponseCode } from '@/common/constants';
import { useHistory, Link } from 'inula-router';
import { useCallback, useEffect, useState, createRef } from 'openinula';
import { Table, Checkbox, ConfigProvider } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import useLocalStorage from '@/hooks/useLocalStorage';
import Dayjs from 'dayjs';
import zhCN from 'antd/es/locale/zh_CN';
import '@/styles/rayServiceDetail.less';
import CodeMirrorEditor from '@/components/CodeMirrorEditor';
export default function Detail() {
  const childCodeMirrorRef = createRef(null);
  const [isCheck, setIsCheck] = useState(false);
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [detailInfo, setDetailInfo] = useState([
    {
      label: 'Job ID：',
      value: 'test-rayservice',
      type: 'job',
    },
    {
      label: 'Job名称：',
      value: 'test-rayservice',
      type: '',
    },
    {
      label: '集群名称：',
      value: '2.31',
      type: 'job',
    },
    {
      label: '集群IP：',
      value: '10.123.132.121',
      type: '',
    },
    {
      label: '状态：',
      value: '运行中',
      type: 'job',
    },
    {
      label: '创建人：',
      value: 'test-rayservice',
      type: '',
    },
    {
      label: '更新时间:',
      value: '2025-01-25 10:10:10',
      type: 'job',
    },
    {
      label: '创建时间：',
      value: '2025-01-25 10:10:10',
      type: '',
    },
    {
      label: 'Job提交模式：',
      value: 'k8sjobmode',
      type: 'job',
    },
    {
      label: '程序入口：',
      value: 'xxxxxxx',
      type: '',
    },
    {
      label: '程序入口CPU数量：',
      value: '1',
      type: 'job',
    },
  ])
  const detailHeadConfigColumns = [
    {
      title: '节点类型',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: '节点配置名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'NPU (卡)',
      dataIndex: 'npu',
      key: 'npu',
    },
    {
      title: 'CPU (Core)',
      dataIndex: 'cpu',
      key: 'cpu',
      editable: true,
    },
    {
      title: '内存 (G)',
      dataIndex: 'memory',
      key: 'memory',
      editable: true,
    },
    {
      title: '最大副本数',
      dataIndex: 'maxCopy',
      key: 'maxCopy',
    },
    {
      title: '最小副本数',
      dataIndex: 'minCopy',
      key: 'minCopy',
    },
    {
      title: 'NPU类型',
      dataIndex: 'npuType',
      key: 'npuType',
    },
  ];
  const detailHeadConfigData = [
    {
      key: '1',
      type: 'head',
      name: '--',
      npu: '',
      cpu: '',
      memory: '',
      maxCopy: '--',
      minCopy: '--',
      npuType: '',
    },
  ];
  useEffect(() => {
  }, [currentTheme]);
  return <div className="detail">
    <p className='detail_dashboard'>
      <InfoCircleOutlined style={{ color: '#346ac4', margin: '0 12px 0 32px' }} />
      监控详情请前往
      <Link to={{ pathname: `/RayOverview` }} style={{ color: '#346ac4' }}>Ray Dashboard</Link>
      查看
    </p>
    <div className='detail_info detail_common_content'>
      <p className='detail_common_title'>基本信息</p>
      <div className='detail_info_row'>
        {detailInfo.map(item => (
          <div className='detail_info_row_single'>
            <p className={`detail_info_row_single_label ${item.type.includes('job') ? 'job_label' : ''}`}>{item.label}</p>
            <p className='detail_info_row_single_value'><span className='detail_info_row_single_status' style={{ display: item.label.includes('状态') ? 'flex' : 'none' }}></span>{item.value}</p>
          </div>
        ))}
      </div>
      <p className='detail_common_title3' style={{ fontSize: '14px' }}>程序入口资源</p>
      <div className='detail_work_environment'>
        <div className='detail_work_environment_single'>
          <p>cuda</p>
          <p className='detail_work_environment_single_equal'>=</p>
          <p>123</p>
        </div>
      </div>
      <p className='detail_common_title3' style={{ fontSize: '14px' }}>其他RayJob配置</p>
      <div className='detail_work_environment'>
        <div className='detail_work_environment_single'>
          <p>cuda</p>
          <p className='detail_work_environment_single_equal'>=</p>
          <p>123</p>
        </div>
      </div>
    </div>
    <div className='detail_cluster detail_common_content'>
      <p className='detail_common_title'>Ray集群配置</p>
      <div className='detail_cluster_image'>
        <div className='detail_cluster_image_single'>
          <p className='detail_cluster_image_single_lable'>镜像名称：</p>
          <p className='detail_cluster_image_single_value'>openfuyao-ray</p>
        </div>
        <div className='detail_cluster_image_single'>
          <p className='detail_cluster_image_single_lable'>镜像版本：</p>
          <p className='detail_cluster_image_single_value'>v0.11</p>
        </div>
      </div>
      <div className='detail_cluster_image'></div>
      <p className='detail_common_title2'>head节点规格配置</p>
      <Table columns={detailHeadConfigColumns} pagination={false} dataSource={detailHeadConfigData} />
      <Checkbox checked={isCheck} disabled >允许头节点处理换工作负载</Checkbox>
      <p className='detail_common_title3'>环境变量</p>
      <p className='detail_common_title4'>无</p>
      <p className='split_line'></p>
      <p className='detail_common_title2'>wodk节点规格配置</p>
      <Table columns={detailHeadConfigColumns} pagination={false} dataSource={detailHeadConfigData} />
      <p className='detail_common_title3'>环境变量</p>
      <div className='detail_work_environment'>
        <div className='detail_work_environment_single'>
          <p>cuda</p>
          <p className='detail_work_environment_single_equal'>=</p>
          <p>123</p>
        </div>
      </div>
    </div>
  </div>;
}