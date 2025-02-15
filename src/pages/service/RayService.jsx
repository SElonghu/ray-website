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
import zhCN from 'antd/es/locale/zh_CN';
import '@/styles/rayService.less';
import { getServiceList, getClusterList, deleteServiceList, addService, stopServiceList, restartServiceList } from '@/api/rayApi.js';
export default function RayService() {
  const { Search } = Input;
  const history = useHistory();
  const creator = JSON.parse(localStorage.getItem('user')).name;
  const [messageApi, contextHolder] = message.useMessage();
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [isShowServiceConfig, setIsShowServiceConfig] = useState(false);
  const [popOpenService, setPopOpenService] = useState(''); // 悬浮框是否展示
  const items = [
    {
      key: '1',
      label: <div onClick={() => goAddConig()}>新建配置</div>,
    },
    {
      key: '2',
      label: <div onClick={() => setIsServiceUpload(true)}>上传配置</div>,
    },
  ];
  const [rayServicePage, setRayServicePage] = useState(DEFAULT_CURRENT_PAGE);
  const [isServiceUpload, setIsServiceUpload] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [filterServiceCreator, setFilterServiceCreator] = useState();
  const [filterCreatorServiceList, setFilterCreatorServiceList] = useState([]);
  const [filterServiceStatus, setFilterServiceStatus] = useState();
  const [originalServiceList, setOriginalServiceList] = useState([]); // 原始数据
  const [rayServiceTableData, setRayServiceTableData] = useState([]);
  const [searchServiceName, setSearchServiceName] = useState();
  const [isServiceDelCheck, setIsServiceDelCheck] = useState(false); // 是否选中
  const [ServiceDelModalOpen, setServiceDelModalOpen] = useState(false);
  const [deleteServiceNameList, setDeleteServiceNameList] = useState([]);
  const [deleteServiceNamespaceList, setDeleteServiceNamespaceList] = useState([]);
  const [multipleServiceDeleteList, setMultipleServiceDeleteList] = useState([]);
  const handleRayServiceTableChange = useCallback(
    (
      _pagination,
      filter,
      _sorter,
      extra
    ) => {
      if (extra.action === 'filter') {
        setFilterServiceCreator(filter.create_by);
        setFilterServiceStatus(filter.cluster_status_zhcn);
      }
    },
    []
  );
  const goAddConig = () => {
    history.push('/RayService/addConfig');
  };
  const rayServiceColumns = [
    {
      title: '服务名称',
      dataIndex: 'name',
      sorter: (a, b) => sorterFirstAlphabet(a.name, b.name),
      render: (_, record) => (
        <Space size="middle" >
          <Link to={{ pathname: `/RayService/detail`, state: { name: record.name, namespace: record.namespace } }}>{record.name}</Link>
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'cluster_status_zhcn',
      filters: filterStatusList,
      filterMultiple: false,
      filteredValue: filterServiceStatus && filterServiceStatus.length ? filterServiceStatus : [],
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
      dataIndex: 'Service_ip',
      sorter: (a, b) => sorterFirstAlphabet(a.Service_ip, b.Service_ip),
      render: (_, record) => record.Service_ip || '-',
    },
    {
      title: '创建人',
      dataIndex: 'create_by',
      filters: filterCreatorServiceList,
      filterMultiple: false,
      filterSearch: true,
      filteredValue: filterServiceCreator && filterServiceCreator.length ? filterServiceCreator : [],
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
                <Button type="link" onClick={() => handleStopService([record])}>终止</Button>
                <Button type="link" onClick={() => handleDeleteService([record])}>删除</Button>
              </div>
            }
            trigger="click"
            open={popOpenService === record.name}
            onOpenChange={newOpen => newOpen ? setPopOpenService(record.name) : setPopOpenService('')}>
            <MoreOutlined className={`common_antd_icon`} />
          </Popover>
        </Space>
      ),
    },
  ];

  const getServiceTable = async (isChange = true) => {
    try {
      const res = await getClusterList();
      if (res.status === ResponseCode.OK) {
        let creatorArr = [];
        let creatorOption = {};
        let _data = res.data.data.items;
        _data.map((item, index) => {
          item.key = index;
          if (!Object.keys(creatorOption).includes(item.create_by)) {
            creatorOption[item.create_by] = item.create_by;
          }
        });
        const creatorKey = Object.keys(creatorOption);
        creatorKey.forEach(item => {
          creatorArr.push({ text: item, value: creatorOption[item] });
        });
        setFilterCreatorServiceList([...creatorArr]);
        setOriginalServiceList(_data);
        handleSearchRayService(_data, isChange); // 先搜索
      }
    } catch (e) {
      if (e.response.data.code === ResponseCode.NotFound) {
        setRayServiceTableData([]); // 数组为空
      }
    }
  };
  const onChangeServiceName = (value) => {
    setSearchServiceName(value);
  };

  // 检索
  const handleSearchRayService = (totalData = originalServiceList, isChange = true) => {
    let temporyList = totalData;
    if (searchServiceName) {
      temporyList = totalData.filter(item => (item.name).toLowerCase().includes(searchServiceName.toLowerCase()));
    } else {
      temporyList = totalData;
    }
    setRayServiceTableData([...temporyList]);
    if (isChange) {
      setRayServicePage(DEFAULT_CURRENT_PAGE)
    } else {
      setRayServicePage(rayServicePage);
    }
  };
  //终止、删除、启动后重置页面
  const resetPage = () => {
    setMultipleServiceDeleteList([]);
    getServiceTable();
    setSelectedRowKeys();
    setSearchServiceName();
    setRayServicePage(DEFAULT_CURRENT_PAGE);
  };

  //启动接口
  const handleStartService = (data) => {
    let startNameList = [];
    let startNamespaceList = [];
    data.map(item => {
      startNameList.push(item.name);
      startNamespaceList.push(item.namespace);
    })
    setDeleteServiceNameList(startNameList);
    setDeleteServiceNamespaceList(startNamespaceList);
    const startList = []
    startNameList.forEach((item, index) => {
      startList.push(restartServiceList(deleteServiceNamespaceList[index], item));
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
  const handleStopService = (data) => {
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
    setDeleteServiceNameList(stopNameList);
    setDeleteServiceNamespaceList(stopNamespaceList);
    const stopList = []
    stopNameList.forEach((item, index) => {
      stopList.push(stopServiceList(deleteServiceNamespaceList[index], item));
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
  const handleDelServiceCancel = () => {
    setServiceDelModalOpen(false);
    setIsServiceDelCheck(false);
  }
  // 确认删除按钮删除
  const handleSilentCheckFn = (e) => {
    setIsServiceDelCheck(e.target.checked);
  };
  // 打开删除弹窗
  const handleDeleteService = (data) => {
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
    setDeleteServiceNameList(_deleteNameList);
    setDeleteServiceNamespaceList(_deleteNamespaceList);
    setServiceDelModalOpen(true);
  };
  // 删除接口
  const deleteService = async () => {
    const deleterList = []
    deleteServiceNameList.map((item, index) => {
      deleterList.push(deleteServiceList(deleteServiceNamespaceList[index], item));
    });
    Promise.allSettled([deleterList]).then(res => {
      res.forEach(res1 => {
        res1.value.forEach((item, index) => {
          item.then((data) => {
            if (data.data.code == ResponseCode.OK) {
              messageApi.success(`${deleteServiceNameList[index]}删除成功！`);
            } else {
              messageApi.error(`${deleteServiceNameList[index]}删除失败,原因：${data.data.msg}！`);
            }
          }).catch((error) => {
            messageApi.error(`${deleteServiceNameList[index]}删除失败！`);
          });
        })
      });
      resetPage();
      setTimeout(() => {
        setServiceDelModalOpen(false);
      }, 500);
      setIsServiceDelCheck(false);
    });
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedRowKeys, selectedRows) => {
      setSelectedRowKeys(selectedRowKeys);
      setMultipleServiceDeleteList(selectedRows);
    },
  };
  const handleChangeConfig = (open) => {
    // 展示创建下拉菜单
    setIsShowServiceConfig(open);
  };
  const cancelFnUpload = () => {
    // 关闭上传配置弹窗
    setIsServiceUpload(false);
  };
  const getServiceUpload = async (data) => {
    // 获取上传配置文件
    const appFormData = new FormData();
    appFormData.append("config", data);
    appFormData.append("createBy", creator);
    appFormData.append("isStart", true);
    try {
      const res = await addService(appFormData);
      if (res.status === ResponseCode.OK) {
        messageApi.success(`新建成功！`);
        setTimeout(() => {
          setIsServiceUpload(false);
        }, 500);
        getServiceTable();
      }
    } catch (e) {
      messageApi.error(`新建失败！`);
    }
  };
  useEffect(() => {
    getServiceTable();
  }, []);
  useEffect(() => {
  }, [currentTheme]);
  return <div className="child_content">
    <BreadCrumbCom className="create_bread" items={[
      { title: 'Ray', path: `/` },
      { title: 'RayService', path: `/RayService` },
    ]} />
    {contextHolder}
    <div className="service_content">
      <div className="service_table">
        <div className="service_table_top">
          <Search
            placeholder="请输入名称"
            allowClear
            value={searchServiceName}
            onChange={() => onChangeServiceName()}
            onSearch={() => handleSearchRayService()}
            style={{ width: 200 }}
          />
          <div>
            <Dropdown
              menu={{ items }}
              open={isShowServiceConfig}
              onOpenChange={handleChangeConfig}
              placement="bottom"
            >
              <Button className='primary_btn'>创建{isShowServiceConfig ? <UpOutlined /> : <DownOutlined />} </Button>
            </Dropdown>
            <Button className='cancel_btn ml16' disabled={!multipleServiceDeleteList.length} onClick={() => handleStartService(multipleServiceDeleteList)}>启动</Button>
            <Button className='cancel_btn ml16' disabled={!multipleServiceDeleteList.length} onClick={() => handleStopService(multipleServiceDeleteList)}>终止</Button>
            <Button className='cancel_btn ml16' disabled={!multipleServiceDeleteList.length} onClick={() => handleDeleteService(multipleServiceDeleteList)}>删除</Button>
          </div>
        </div>
        <ConfigProvider locale={zhCN}>
          <Table
            id='rayServiceTable'
            rowSelection={rowSelection}
            columns={rayServiceColumns}
            dataSource={rayServiceTableData}
            onChange={handleRayServiceTableChange}
            pagination={{
              className: 'page',
              current: rayServicePage,
              showTotal: (total) => `共${total}条`,
              showSizeChanger: true,
              showQuickJumper: true,
              pageSizeOptions: [10, 20, 50],
              onChange: page => setRayServicePage(page),
            }}
          />
        </ConfigProvider>
      </div>
    </div>
    <DeleteInfoModal
      title="删除RayService"
      open={ServiceDelModalOpen}
      cancelFn={handleDelServiceCancel}
      content={[
        '删除静默后，相关告警会恢复至当前告警列表。',
        `确定删除静默${deleteServiceNameList[0]}${deleteServiceNameList.length > 1 ? '等多条数据' : ''} 吗？`,
      ]}
      showCheck={true}
      isCheck={isServiceDelCheck}
      checkFn={handleSilentCheckFn}
      confirmFn={deleteService} />
    <UploadConfigInfoModal
      open={isServiceUpload}
      title={'上传配置'}
      cancelText={'取消'}
      cancelFn={cancelFnUpload}
      confirmText={'上传并部署'}
      uploadText={'选择文件'}
      downloadText={'下载RayService模版'}
      uploadtip={'文件最大限制1M，支持上传yaml格式。'}
      size={1}
      type={'yaml'}
      propsServiceUpload={getServiceUpload}
    />
  </div>;
}