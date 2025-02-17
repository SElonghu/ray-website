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
import { useHistory, Link, useLocation } from 'inula-router';
import { useCallback, useEffect, useState, createRef } from 'openinula';
import { Table, Checkbox, ConfigProvider } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import useLocalStorage from '@/hooks/useLocalStorage';
import Dayjs from 'dayjs';
import zhCN from 'antd/es/locale/zh_CN';
import '@/styles/rayServiceDetail.less';
import CodeMirrorEditor from '@/components/CodeMirrorEditor';
import { getClusterDetail } from '@/api/rayApi.js';
import { yamlTojson, filterStatusValue } from '@/tools/utils';
export default function Detail() {
  const childCodeMirrorRef = createRef(null);
  const location = useLocation();
  const clusterName = location.state.name;
  const clusterNameSpace = location.state.namespace;
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [detailInfo, setDetailInfo] = useState([]);
  const [clusterImageName, setClusterImageName] = useState();
  const [clusterImageVersion, setClusterImageVersion] = useState();
  const [clusterHeadChangeWork, setClusterHeadChangeWork] = useState(false);
  const [headEnv, setHeadEnv] = useState([]);
  const [workEnv, setWorkEnv] = useState([]);
  const [workTableData, setWorkTableData] = useState([]);
  const [headTableData, setHeadTableData] = useState([]);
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
      render: (_, record) => record.npu !== '' ? record.npu : '--',
    },
    {
      title: 'CPU (Core)',
      dataIndex: 'cpu',
      key: 'cpu',
      render: (_, record) => record.cpu || '--',
    },
    {
      title: '内存 (G)',
      dataIndex: 'memory',
      key: 'memory',
      render: (_, record) => record.memory || '--',
    },
    {
      title: '最大副本数',
      dataIndex: 'maxCopy',
      key: 'maxCopy',
      render: (_, record) => record.maxCopy || '--',
    },
    {
      title: '最小副本数',
      dataIndex: 'minCopy',
      key: 'minCopy',
      render: (_, record) => record.minCopy || '--',
    },
    {
      title: 'NPU类型',
      dataIndex: 'npuType',
      key: 'npuType',
      render: (_, record) => record.npuType || '--',
    },
  ];
  const getClusterInfo = async () => {
    let detailInfo = [
      {
        label: '集群名称：',
        value: '',
        type: '',
      },
      {
        label: 'Ray版本：',
        value: '',
        type: 'cluster',
      },
      {
        label: '状态：',
        value: '',
        type: '',
      },
      {
        label: '集群IP：',
        value: '',
        type: 'cluster',
      },
      {
        label: 'GSC端口：',
        value: '',
        type: '',
      },
      {
        label: 'Dashboard端口：',
        value: '',
        type: 'cluster',
      },
      {
        label: '创建人：',
        value: '',
        type: '',
      },
      {
        label: '创建时间：',
        value: '',
        type: 'cluster',
      },
      {
        label: '更新时间:',
        value: '',
        type: '',
      },
    ];
    try {
      const res = await getClusterDetail(clusterNameSpace, clusterName);
      if (res.status === ResponseCode.OK) {
        detailInfo[0].value = res.data.data.name;
        detailInfo[1].value = res.data.data.ray_version;
        detailInfo[2].value = res.data.data.cluster_status_zhcn;
        detailInfo[3].value = res.data.data.cluster_ip;
        detailInfo[4].value = res.data.data.gcs_port;
        detailInfo[5].value = res.data.data.dashboard_port;
        detailInfo[6].value = res.data.data.create_by;
        detailInfo[7].value = res.data.data.create_time;
        detailInfo[8].value = res.data.data.update_time;
        setDetailInfo(detailInfo);
        let configData = yamlTojson(res.data.data.config_detail);
        const headGroupSpec = configData.spec.headGroupSpec;
        const workerGroupSpecs = configData.spec.workerGroupSpecs;
        setClusterImageName(headGroupSpec.template.spec.containers[0].image.split(":")[0]);
        setClusterImageVersion(headGroupSpec.template.spec.containers[0].image.split(":")[1]);
        setClusterHeadChangeWork(Object.prototype.hasOwnProperty.call(headGroupSpec.rayStartParams, 'num-cpus'));
        const isHasHeadenv = Object.prototype.hasOwnProperty.call(headGroupSpec.template.spec.containers[0], 'resources') && Object.prototype.hasOwnProperty.call(headGroupSpec.template.spec.containers[0].resources, 'env');
        setHeadEnv(isHasHeadenv ? headGroupSpec.template.spec.containers[0].resources.env : []);
        let headTableSourece = [];
        const headLimitsKeys = Object.keys(headGroupSpec.template.spec.containers[0].resources.limits);
        const headNpuKeyArr = headLimitsKeys.filter(item => item !== 'npu' && item !== 'cpu' && item !== 'memory');
        headTableSourece.push(
          {
            type: 'head',
            name: headGroupSpec.template.spec.containers[0].name,
            npu: Object.prototype.hasOwnProperty.call(headGroupSpec.template.spec.containers[0].resources.limits, 'npu') ? headGroupSpec.template.spec.containers[0].resources.limits.npu : '',
            cpu: headGroupSpec.template.spec.containers[0].resources.limits.cpu,
            memory: headGroupSpec.template.spec.containers[0].resources.limits.memory,
            maxCopy: headGroupSpec.maxReplicas,
            minCopy: headGroupSpec.minReplicas,
            npuType: headNpuKeyArr.length ? headGroupSpec.template.spec.containers[0].resources.limits[headNpuKeyArr[0]] : '',
          }
        )
        let workEnvData = [];
        let workTableSourece = [];
        workerGroupSpecs.map(item => {
          const limitsKeys = Object.keys(item.template.spec.containers[0].resources.limits);
          const npuKeyArr = limitsKeys.filter(item => item !== 'npu' && item !== 'cpu' && item !== 'memory');
          workTableSourece.push(
            {
              type: 'worker',
              name: item.template.spec.containers[0].name,
              npu: Object.prototype.hasOwnProperty.call(item.template.spec.containers[0].resources.limits, 'npu') ? item.template.spec.containers[0].resources.limits.npu : '',
              cpu: item.template.spec.containers[0].resources.limits.cpu,
              memory: item.template.spec.containers[0].resources.limits.memory,
              maxCopy: item.maxReplicas,
              minCopy: item.minReplicas,
              npuType: npuKeyArr.length ? item.template.spec.containers[0].resources.limits[npuKeyArr[0]] : '',
            }
          )
          // 获取workenv
          const isHasWodkenv = Object.prototype.hasOwnProperty.call(item.template.spec.containers[0], 'resources') && Object.prototype.hasOwnProperty.call(item.template.spec.containers[0].resources, 'env');
          if (isHasWodkenv) {
            workEnvData = workEnvData.concat(item.template.spec.containers[0].resources.env);
          }
        })
        setHeadTableData(headTableSourece);
        setWorkTableData(workTableSourece);
        setWorkEnv(workEnvData);
      }
    } catch (error) {
      if (error.response.status === ResponseCode.Forbidden) {
        messageApi.error('操作失败，当前用户没有操作权限，请联系管理员添加权限!');
      } else {
        messageApi.error(`获取${clusterName}详情失败！`);
      }
    }
  };
  useEffect(() => {
    getClusterInfo();
  }, []);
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
            <p className={`detail_info_row_single_label ${item.type.includes('cluster') ? 'cluster_label' : ''}`}>{item.label}</p>
            <p className='detail_info_row_single_value'><span className='detail_info_row_single_status' style={{ display: item.label.includes('状态') ? 'flex' : 'none', background: filterStatusValue(item.value) }}></span>{item.value}</p>
          </div>
        ))}
      </div>
    </div>
    <div className='detail_cluster detail_common_content'>
      <p className='detail_common_title'>算法框架</p>
      <div className='detail_cluster_image'>
        <div className='detail_cluster_image_single'>
          <p className='detail_cluster_image_single_lable'>镜像名称：</p>
          <p className='detail_cluster_image_single_value'>{clusterImageName}</p>
        </div>
        <div className='detail_cluster_image_single'>
          <p className='detail_cluster_image_single_lable'>镜像版本：</p>
          <p className='detail_cluster_image_single_value'>{clusterImageVersion}</p>
        </div>
      </div>
    </div>
    <div className='detail_cluster detail_common_content'>
      <p className='detail_common_title2'>head节点规格配置</p>
      <Table columns={detailHeadConfigColumns} pagination={false} dataSource={headTableData} />
      <Checkbox checked={clusterHeadChangeWork} disabled >允许头节点处理换工作负载</Checkbox>
      <p className='detail_common_title3'>环境变量</p>
      {headEnv.length ?
        <div className='detail_work_environment'>
          {headEnv.map(item => {
            <div className='detail_work_environment_single'>
              <p>{item.name}</p>
              <p className='detail_work_environment_single_equal'>=</p>
              <p>{item.value}</p>
            </div>
          })}
        </div>
        :
        <p className='detail_common_title4'>无</p>
      }
      <p className='split_line'></p>
      <p className='detail_common_title2'>wodk节点规格配置</p>
      <Table columns={detailHeadConfigColumns} pagination={false} dataSource={workTableData} />
      <p className='detail_common_title3'>环境变量</p>
      {workEnv.length ?
        <div className='detail_work_environment'>
          {workEnv.map(item => {
            <div className='detail_work_environment_single'>
              <p>{item.name}</p>
              <p className='detail_work_environment_single_equal'>=</p>
              <p>{item.value}</p>
            </div>
          })}
        </div>
        :
        <p className='detail_common_title4'>无</p>
      }
    </div>
  </div>;
}