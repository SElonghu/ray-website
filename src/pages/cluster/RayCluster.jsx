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
import { containerRouterPrefix, ResponseCode, DEFAULT_CURRENT_PAGE, filterStatusList } from '@/common/constants';
import { useHistory, Link } from 'inula-router';
import { useCallback, useEffect, useState } from 'openinula';
import { Input, Space, Button, Dropdown, Table, Popover, ConfigProvider, message } from 'antd';
import { DownOutlined, UpOutlined, MoreOutlined } from '@ant-design/icons';
import useLocalStorage from '@/hooks/useLocalStorage';
import UploadConfigInfoModal from '@/components/UploadConfig';
import { sorterFirstAlphabet, filterStatusValue } from '@/tools/utils';
import DeleteInfoModal from '@/components/DeleteInfoModal';
import Dayjs from 'dayjs';
import zhCN from 'antd/es/locale/zh_CN';
import '@/styles/rayService.less';
import { getClusterList, deleteClusterList, addCluster, stopClusterList, restartClusterList } from '@/api/rayApi.js';
export default function RayCluster() {
  const { Search } = Input;
  const history = useHistory();
  const creator = JSON.parse(localStorage.getItem('user')).name;
  const [messageApi, contextHolder] = message.useMessage();
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [isShowConfig, setIsShowConfig] = useState(false);
  const [popOpen, setPopOpen] = useState(''); // 悬浮框是否展示
  const items = [
    {
      key: '1',
      label: <div onClick={() => goAddConig()}>新建配置</div>,
    },
    {
      key: '2',
      label: <div onClick={() => setIsClusterUpload(true)}>上传配置</div>,
    },
  ];
  const [rayClusterPage, setRayClusterPage] = useState(DEFAULT_CURRENT_PAGE);
  const [isClusterUpload, setIsClusterUpload] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [filterVersion, setFilterVersion] = useState();
  const [filterVersionList, setFilterVersionList] = useState([]);
  const [filterCreator, setFilterCreator] = useState();
  const [filterCreatorList, setFilterCreatorList] = useState([]);
  const [filterStatus, setFilterStatus] = useState();
  const [originalList, setOriginalList] = useState([]); // 原始数据
  const [rayClusterTableData, setRayClusterTableData] = useState([]);
  const [searchName, setSearchName] = useState();
  const [isClusterDelCheck, setIsClusterDelCheck] = useState(false); // 是否选中
  const [clusterDelModalOpen, setClusterDelModalOpen] = useState(false);
  const [deleteClusterNameList, setDeleteClusterNameList] = useState([]);
  const [deleteClusterNamespaceList, setDeleteClusterNamespaceList] = useState([]);
  const [multipleDeleteList, setMultipleDeleteList] = useState([]);
  const handleRayClusterTableChange = useCallback(
    (
      _pagination,
      filter,
      _sorter,
      extra
    ) => {
      if (extra.action === 'filter') {
        setFilterVersion(filter.ray_version);
        setFilterCreator(filter.create_by);
        setFilterStatus(filter.cluster_status_zhcn);
      }
    },
    []
  );
  const goAddConig = () => {
    history.push('/RayCluster/addConfig');
  };
  const rayClusterColumns = [
    {
      title: '集群名称',
      dataIndex: 'name',
      sorter: (a, b) => sorterFirstAlphabet(a.name, b.name),
      render: (_, record) => (
        <Space size="middle" >
          <Link to={{ pathname: `/RayCluster/detail`, state: { name: record.name, namespace: record.namespace } }}>{record.name}</Link>
        </Space>
      ),
    },
    {
      title: 'Ray版本',
      dataIndex: 'ray_version',
      filters: filterVersionList,
      filterMultiple: false,
      filteredValue: filterVersion && filterVersion.length ? filterVersion : [],
      sorter: (a, b) => sorterFirstAlphabet(a.ray_version, b.ray_version),
      onFilter: (value, record) => record.ray_version.toLowerCase() === value.toLowerCase(),
      render: (_, record) => record.ray_version || '-',
    },
    {
      title: '状态',
      dataIndex: 'cluster_status_zhcn',
      filters: filterStatusList,
      filterMultiple: false,
      filteredValue: filterStatus && filterStatus.length ? filterStatus : [],
      sorter: (a, b) => sorterFirstAlphabet(a.cluster_status_zhcn, b.cluster_status_zhcn),
      onFilter: (value, record) => record.cluster_status_zhcn.toLowerCase() === value.toLowerCase(),
      render: (_, record) => (
        <div className='status_content'>
          <p className='status' style={{ background: filterStatusValue(record.cluster_status_zhcn) }} />
          <p >{record.cluster_status_zhcn || '-'}</p>
        </div>
      ),
    },
    {
      title: '集群IP',
      dataIndex: 'cluster_ip',
      sorter: (a, b) => sorterFirstAlphabet(a.cluster_ip, b.cluster_ip),
      render: (_, record) => record.cluster_ip || '-',
    },
    {
      title: 'GSC端口',
      dataIndex: 'gcs_port',
      sorter: (a, b) => sorterFirstAlphabet(a.gcs_port, b.gcs_port),
      render: (_, record) => record.gcs_port || '-',
    },
    {
      title: 'Dashboard端口',
      dataIndex: 'dashboard_port',
      sorter: (a, b) => sorterFirstAlphabet(a.dashboard_port, b.dashboard_port),
      render: (_, record) => record.dashboard_port || '-',
    },
    {
      title: '创建人',
      dataIndex: 'create_by',
      filters: filterCreatorList,
      filterMultiple: false,
      filterSearch: true,
      filteredValue: filterCreator && filterCreator.length ? filterCreator : [],
      sorter: (a, b) => sorterFirstAlphabet(a.create_by, b.create_by),
      onFilter: (value, record) => record.create_by.toLowerCase() === value.toLowerCase(),
      render: (_, record) => record.create_by || '-',
    },
    {
      title: '创建时间',
      dataIndex: 'create_time',
      sorter: (a, b) => sorterFirstAlphabet(a.create_time, b.create_time),
      render: (_, record) => record.create_time || '-',
    },
    {
      title: '更新时间',
      dataIndex: 'update_time',
      sorter: (a, b) => sorterFirstAlphabet(a.update_time, b.update_time),
      render: (_, record) => record.update_time || '-',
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
                <Button type="link" onClick={() => handleStopCluster([record])}>终止</Button>
                <Button type="link" onClick={() => handleDeleteCluster([record])}>删除</Button>
              </div>
            }
            trigger="click"
            open={popOpen === record.name}
            onOpenChange={newOpen => newOpen ? setPopOpen(record.name) : setPopOpen('')}>
            <MoreOutlined className={`common_antd_icon`} />
          </Popover>
        </Space>
      ),
    },
  ];

  const getClusterTable = async (isChange = true) => {
    try {
      const res = await getClusterList();
      if (res.status === ResponseCode.OK) {
        let versionArr = [];
        let versionOption = {};
        let creatorArr = [];
        let creatorOption = {};
        let _data = res.data.data.items;
        _data.map((item, index) => {
          item.key = index;
          if (!Object.keys(versionOption).includes(item.ray_version)) {
            versionOption[item.ray_version] = item.ray_version;
          }
          if (!Object.keys(creatorOption).includes(item.create_by)) {
            creatorOption[item.create_by] = item.create_by;
          }
        });
        const versionKey = Object.keys(versionOption);
        versionKey.forEach(item => {
          versionArr.push({ text: item, value: versionOption[item] });
        });
        setFilterVersionList([...versionArr]);
        const creatorKey = Object.keys(creatorOption);
        creatorKey.forEach(item => {
          creatorArr.push({ text: item, value: creatorOption[item] });
        });
        setFilterCreatorList([...creatorArr]);
        setOriginalList(_data);
        handleSearchRayCluster(_data, isChange); // 先搜索
      }
    } catch (e) {
      if (e.response.data.code === ResponseCode.NotFound) {
        setRayClusterTableData([]); // 数组为空
      }
    }
  };
  const onChangeName = (value) => {
    setSearchName(value);
  };

  // 检索
  const handleSearchRayCluster = (totalData = originalList, isChange = true) => {
    let temporyList = totalData;
    if (searchName) {
      temporyList = totalData.filter(item => (item.name).toLowerCase().includes(searchName.toLowerCase()));
    } else {
      temporyList = totalData;
    }
    setRayClusterTableData([...temporyList]);
    if (isChange) {
      setRayClusterPage(DEFAULT_CURRENT_PAGE)
    } else {
      setRayClusterPage(rayClusterPage);
    }
  };
  //终止、删除、启动后重置页面
  const resetPage = () => {
    setMultipleDeleteList([]);
    getClusterTable();
    setSelectedRowKeys();
    setSearchName();
    setRayClusterPage(DEFAULT_CURRENT_PAGE);
  };

  //启动接口
  const handleStartCluster = (data) => {
    let startNameList = [];
    let startNamespaceList = [];
    data.map(item => {
      startNameList.push(item.name);
      startNamespaceList.push(item.namespace);
    })
    setDeleteClusterNameList(startNameList);
    setDeleteClusterNamespaceList(startNamespaceList);
    const startList = []
    startNameList.forEach((item, index) => {
      startList.push(restartClusterList(deleteClusterNamespaceList[index], item));
      return item;
    });
    Promise.allSettled([startList]).then(res => {
      res.forEach(res1 => {
        res1.value.forEach((item, index) => {
          item.then((data) => {
            if (data.data.code == ResponseCode.OK) {
              messageApi.success(`${startNameList[index]}启动成功！`);
            } else {
              messageApi.error(`${startNameList[index]}启动失败,原因：${data.data.msg}！`);
            }
          }).catch((error) => {
            messageApi.error(`${startNameList[index]}启动失败！`);
          });
        })
      });
      resetPage();
    });
  };

  // 终止接口
  const handleStopCluster = (data) => {
    if (data.length === 1) {
      setSelectedRowKeys([]);
    } else {
      setSelectedRowKeys(selectedRowKeys);
    }
    let stopNameList = [];
    let stopNamespaceList = [];
    data.map(item => {
      stopNameList.push(item.name);
      stopNamespaceList.push(item.namespace);
    })
    setDeleteClusterNameList(stopNameList);
    setDeleteClusterNamespaceList(stopNamespaceList);
    const stopList = []
    stopNameList.forEach((item, index) => {
      stopList.push(stopClusterList(deleteClusterNamespaceList[index], item));
      return item;
    });
    Promise.allSettled([stopList]).then(res => {
      res.forEach(res1 => {
        res1.value.forEach((item, index) => {
          item.then((data) => {
            if (data.data.code == ResponseCode.OK) {
              messageApi.success(`${stopNameList[index]}终止成功！`);
            } else {
              messageApi.error(`${stopNameList[index]}终止失败,原因：${data.data.msg}！`);
            }
          }).catch((error) => {
            messageApi.error(`${stopNameList[index]}终止失败！`);
          });
        })
      });
      resetPage();
    });
  };
  // 取消删除
  const handleDelClusterCancel = () => {
    setClusterDelModalOpen(false);
    setIsClusterDelCheck(false);
  }
  // 确认删除按钮删除
  const handleSilentCheckFn = (e) => {
    setIsClusterDelCheck(e.target.checked);
  };
  // 打开删除弹窗
  const handleDeleteCluster = (data) => {
    if (data.length === 1) {
      setSelectedRowKeys([]);
    } else {
      setSelectedRowKeys(selectedRowKeys);
    }
    let _deleteNameList = [];
    let _deleteNamespaceList = [];
    data.map(item => {
      _deleteNameList.push(item.name);
      _deleteNamespaceList.push(item.namespace);
    })
    setDeleteClusterNameList(_deleteNameList);
    setDeleteClusterNamespaceList(_deleteNamespaceList);
    setClusterDelModalOpen(true);
  };
  // 删除接口
  const deleteCluster = async () => {
    const deleterList = []
    deleteClusterNameList.map((item, index) => {
      deleterList.push(deleteClusterList(deleteClusterNamespaceList[index], item));
    });
    Promise.allSettled([deleterList]).then(res => {
      res.forEach(res1 => {           
        res1.value.forEach((item, index) => {
          item.then((data) => {
            if (data.data.code == ResponseCode.OK) {
              messageApi.success(`${deleteClusterNameList[index]}删除成功！`);
            } else {
              messageApi.error(`${deleteClusterNameList[index]}删除失败,原因：${data.data.msg}！`);
            }
          }).catch((error) => {
            messageApi.error(`${deleteClusterNameList[index]}删除失败！`);
          });
        })
      });
      resetPage();
      setTimeout(() => {
        setClusterDelModalOpen(false);
      }, 500);
      setIsClusterDelCheck(false);
    });
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedRowKeys, selectedRows) => {
      setSelectedRowKeys(selectedRowKeys);
      setMultipleDeleteList(selectedRows);
    },
  };
  const handleChangeConfig = (open) => {
    // 展示创建下拉菜单
    setIsShowConfig(open);
  };
  const cancelFnUpload = () => {
    // 关闭上传配置弹窗
    setIsClusterUpload(false);
  };
  const getClusterUpload = async (data) => {
    // 获取上传配置文件
    const appFormData = new FormData();
    appFormData.append("config", data);
    appFormData.append("createBy", creator);
    appFormData.append("isStart", true);
    try {
      const res = await addCluster(appFormData);
      if (res.status === ResponseCode.OK) {
        messageApi.success(`新建成功！`);
        setTimeout(() => {
          setIsClusterUpload(false);
        }, 500);
        getClusterTable();
      }
    } catch (e) {
      messageApi.error(`新建失败！`);
    }
  };
  useEffect(() => {
    getClusterTable();
  }, []);
  useEffect(() => {
  }, [currentTheme]);
  return <div className="child_content">
    <BreadCrumbCom className="create_bread" items={[
      { title: 'Ray', path: `/` },
      { title: 'RayCluster', path: `/RayCluster` },
    ]} />
    {contextHolder}
    <div className="service_content">
      <div className="service_table">
        <div className="service_table_top">
          <Search
            placeholder="请输入名称"
            allowClear
            value={searchName}
            onChange={() => onChangeName()}
            onSearch={() => handleSearchRayCluster()}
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
            <Button className='cancel_btn ml16' disabled={!multipleDeleteList.length} onClick={() => handleStartCluster(multipleDeleteList)}>启动</Button>
            <Button className='cancel_btn ml16' disabled={!multipleDeleteList.length} onClick={() => handleStopCluster(multipleDeleteList)}>终止</Button>
            <Button className='cancel_btn ml16' disabled={!multipleDeleteList.length} onClick={() => handleDeleteCluster(multipleDeleteList)}>删除</Button>
          </div>
        </div>
        <ConfigProvider locale={zhCN}>
          <Table
            id='rayServiceTable'
            rowSelection={rowSelection}
            columns={rayClusterColumns}
            dataSource={rayClusterTableData}
            onChange={handleRayClusterTableChange}
            pagination={{
              className: 'page',
              current: rayClusterPage,
              showTotal: (total) => `共${total}条`,
              showSizeChanger: true,
              showQuickJumper: true,
              pageSizeOptions: [10, 20, 50],
              onChange: page => setRayClusterPage(page),
            }}
          />
        </ConfigProvider>
      </div>
    </div>
    <DeleteInfoModal
      title="删除RayCluster"
      open={clusterDelModalOpen}
      cancelFn={handleDelClusterCancel}
      content={[
        '删除静默后，相关告警会恢复至当前告警列表。',
        `确定删除静默${deleteClusterNameList[0]}${deleteClusterNameList.length > 1 ? '等多条数据' : ''} 吗？`,
      ]}
      showCheck={true}
      isCheck={isClusterDelCheck}
      checkFn={handleSilentCheckFn}
      confirmFn={deleteCluster} />
    <UploadConfigInfoModal
      open={isClusterUpload}
      title={'上传配置'}
      cancelText={'取消'}
      cancelFn={cancelFnUpload}
      confirmText={'上传并部署'}
      uploadText={'选择文件'}
      downloadText={'下载RayCluster模版'}
      uploadtip={'文件最大限制1M，支持上传yaml格式。'}
      size={1}
      type={'yaml'}
      propsServiceUpload={getClusterUpload}
    />
  </div>;
}