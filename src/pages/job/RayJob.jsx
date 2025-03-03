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
import { containerRouterPrefix, ResponseCode, DEFAULT_CURRENT_PAGE, filterJobStatusList } from '@/common/constants';
import { useHistory, Link } from 'inula-router';
import { useCallback, useEffect, useState } from 'openinula';
import { Input, Space, Button, Dropdown, Table, Popover, ConfigProvider, message, Form } from 'antd';
import { DownOutlined, UpOutlined, MoreOutlined } from '@ant-design/icons';
import useLocalStorage from '@/hooks/useLocalStorage';
import UploadConfigInfoModal from '@/components/UploadConfig';
import { sorterFirstAlphabet, filterJobStatusValue } from '@/tools/utils';
import DeleteInfoModal from '@/components/DeleteInfoModal';
import zhCN from 'antd/es/locale/zh_CN';
import '@/styles/rayJob.less';
import { getJobList, deleteJobList, addJob, stopJobList, restartJobList } from '@/api/rayApi.js';
export default function RayJob() {
  const history = useHistory();
  const [jobForm] = Form.useForm();
  const creator = JSON.parse(localStorage.getItem('user')).name || '';
  const [messageApi, contextHolder] = message.useMessage();
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [isShowJobConfig, setIsShowJobConfig] = useState(false);
  const [popOpenJob, setPopOpenJob] = useState(''); // 悬浮框是否展示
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
  const [rayJobPage, setRayJobPage] = useState(DEFAULT_CURRENT_PAGE);
  const [isJobUpload, setIsJobUpload] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [filterJobCreator, setFilterJobCreator] = useState();
  const [filterCreatorJobList, setFilterCreatorJobList] = useState([]);
  const [filterJobStatus, setFilterJobStatus] = useState();
  const [originalJobList, setOriginalJobList] = useState([]); // 原始数据
  const [rayJobTableData, setRayJobTableData] = useState([]);
  const [isJobDelCheck, setIsJobDelCheck] = useState(false); // 是否选中
  const [JobDelModalOpen, setJobDelModalOpen] = useState(false);
  const [selectJobNameList, setSelectJobNameList] = useState([]);
  const [selectJobNamespaceList, setSelectJobNamespaceList] = useState([]);
  const [multipleJobDeleteList, setMultipleJobDeleteList] = useState([]);
  const handleRayJobTableChange = useCallback(
    (
      _pagination,
      filter,
      _sorter,
      extra
    ) => {
      if (extra.action === 'filter') {
        setFilterJobCreator(filter.create_by);
        setFilterJobStatus(filter.cluster_status_zhcn);
      }
    },
    []
  );
  const goAddConig = () => {
    history.push('/RayJob/addConfig');
  };
  const rayJobColumns = [
    {
      title: 'Job名称',
      dataIndex: 'name',
      sorter: (a, b) => sorterFirstAlphabet(a.name, b.name),
      render: (_, record) => (
        <Space size="middle" >
          <Link to={{ pathname: `/RayJob/detail`, state: { name: record.name, namespace: record.namespace, status: record.cluster_status_zhcn } }}>{record.name || '-'}</Link>
        </Space>
      ),
    },
    {
      title: 'Job ID',
      dataIndex: 'job_id',
      sorter: (a, b) => sorterFirstAlphabet(a.job_id, b.job_id),
      render: (_, record) => record.job_id || '-',
    },
    {
      title: '集群名称',
      dataIndex: 'raycluster_name',
      sorter: (a, b) => sorterFirstAlphabet(a.raycluster_name, b.name),
      render: (_, record) => record.raycluster_name || '-',
    },
    {
      title: '状态',
      dataIndex: 'cluster_status_zhcn',
      filters: filterJobStatusList,
      filterMultiple: false,
      filteredValue: filterJobStatus && filterJobStatus.length ? filterJobStatus : [],
      sorter: (a, b) => sorterFirstAlphabet(a.cluster_status_zhcn, b.cluster_status_zhcn),
      onFilter: (value, record) => record.cluster_status_zhcn.toLowerCase() === value.toLowerCase(),
      render: (_, record) => (
        <div className='status_content'>
          <p className='status' style={{ background: filterJobStatusValue(record.cluster_status_zhcn) }} />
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
      title: '创建人',
      dataIndex: 'create_by',
      filters: filterCreatorJobList,
      filterMultiple: false,
      filterSearch: true,
      filteredValue: filterJobCreator && filterJobCreator.length ? filterJobCreator : [],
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
          <Popover placement="bottom" getPopupContainer={() => document.getElementById('rayJobTable')}
            content={
              <div className="pop_modal">
                <Button type="link" disabled={record.cluster_status_zhcn !== '失败' && record.cluster_status_zhcn !== '未运行'} onClick={() => handleStartJob([record])}>启动</Button>
                <Button type="link" disabled={record.cluster_status_zhcn === '未运行'} onClick={() => handleStopJob([record])}>终止</Button>
                <Button type="link" disabled={record.cluster_status_zhcn === '运行中'} onClick={() => handleDeleteJob([record])}>删除</Button>
              </div>
            }
            trigger="click"
            open={popOpenJob === record.key}
            onOpenChange={newOpen => newOpen ? setPopOpenJob(record.key) : setPopOpenJob('')}>
            <MoreOutlined style={{ color: '#346ac4' }} className={`common_antd_icon`} />
          </Popover>
        </Space>
      ),
    },
  ];

  const getJobTable = async (isChange = true) => {
    try {
      const res = await getJobList();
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
        setFilterCreatorJobList([...creatorArr]);
        setOriginalJobList(_data);
        handleSearchRayJob(_data, isChange); // 先搜索
      }
    } catch (e) {
      if (e.response.data.code === ResponseCode.NotFound) {
        setRayJobTableData([]); // 数组为空
      }
    }
  };

  // 检索
  const handleSearchRayJob = (totalData = originalJobList, isChange = true) => {
    let temporyList = totalData;
    const jobFormName = jobForm.getFieldValue('job_name');
    if (jobFormName) {
      temporyList = totalData.filter(item => (item.name).toLowerCase().includes(jobFormName.toLowerCase()));
    } else {
      temporyList = totalData;
    }
    temporyList.map((item, index) => {
      item['key'] = index;
    })
    setRayJobTableData([...temporyList]);
    if (isChange) {
      setRayJobPage(DEFAULT_CURRENT_PAGE)
    } else {
      setRayJobPage(rayJobPage);
    }
  };
  //终止、删除、启动后重置页面
  const resetPage = () => {
    setMultipleJobDeleteList([]);
    getJobTable();
    setSelectedRowKeys();
    setRayJobPage(DEFAULT_CURRENT_PAGE);
    jobForm.setFieldsValue('job_name', '');
  };

  //启动接口
  const handleStartJob = (data) => {
    if (data.length === 1) {
      setSelectedRowKeys([]);
    } else {
      setSelectedRowKeys(selectedRowKeys);
    }
    let startNameList = [];
    let startNamespaceList = [];
    data.map(item => {
      startNameList.push(item.name);
      startNamespaceList.push(item.namespace);
    });
    setSelectJobNameList(startNameList);
    setSelectJobNamespaceList(startNamespaceList);
    const startList = [];
    startNameList.forEach((item, index) => {
      startList.push(restartJobList(selectJobNamespaceList[index], item));
      return item;
    });
    Promise.allSettled([startList]).then(res => {
      res.forEach(res1 => {
        res1.value.forEach((item, index) => {
          item.then((data) => {
            if (data.data.code == ResponseCode.OK) {
              messageApi.success(`${startNameList[index]}启动成功！`);
            }
          }).catch((error) => {
            messageApi.error(`${startNameList[index]}启动失败，原因：${error.response.data.msg}！`);
          });
        })
      });
      resetPage();
    });
  };

  // 终止接口
  const handleStopJob = (data) => {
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
    setSelectJobNameList(stopNameList);
    setSelectJobNamespaceList(stopNamespaceList);
    const stopList = [];
    stopNameList.forEach((item, index) => {
      stopList.push(stopJobList(selectJobNamespaceList[index], item));
      return item;
    });
    Promise.allSettled([stopList]).then(res => {
      res.forEach(res1 => {
        res1.value.forEach((item, index) => {
          item.then((data) => {
            if (data.data.code == ResponseCode.OK) {
              messageApi.success(`${stopNameList[index]}终止成功！`);
            }
          }).catch((error) => {
            messageApi.error(`${stopNameList[index]}终止失败，原因：${error.response.data.msg}！`);
          });
        })
      });
      resetPage();
    });
  };
  // 取消删除
  const handleDelJobCancel = () => {
    setJobDelModalOpen(false);
    setIsJobDelCheck(false);
  };
  // 确认删除按钮删除
  const handleJobCheckFn = (e) => {
    setIsJobDelCheck(e.target.checked);
  };
  // 打开删除弹窗
  const handleDeleteJob = (data) => {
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
    setSelectJobNameList(_deleteNameList);
    setSelectJobNamespaceList(_deleteNamespaceList);
    setJobDelModalOpen(true);
  };
  // 删除接口
  const deleteJob = async () => {
    const deleterList = []
    selectJobNameList.map((item, index) => {
      deleterList.push(deleteJobList(selectJobNamespaceList[index], item));
    });
    Promise.allSettled([deleterList]).then(res => {
      res.forEach(res1 => {
        res1.value.forEach((item, index) => {
          item.then((data) => {
            if (data.data.code == ResponseCode.OK) {
              messageApi.success(`${selectJobNameList[index]}删除成功！`);
            }
          }).catch((error) => {
            messageApi.error(`${selectJobNameList[index]}删除失败，原因：${error.response.data.msg}！`);
          });
        })
      });
      resetPage();
      setTimeout(() => {
        setJobDelModalOpen(false);
      }, 500);
      setIsJobDelCheck(false);
    });
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedRowKeys, selectedRows) => {
      setSelectedRowKeys(selectedRowKeys);
      setMultipleJobDeleteList(selectedRows);
    },
  };
  const handleChangeConfig = (open) => {
    // 展示创建下拉菜单
    setIsShowJobConfig(open);
  };
  const cancelFnUpload = () => {
    // 关闭上传配置弹窗
    setIsJobUpload(false);
  };
  const getJobUpload = async (data) => {
    // 获取上传配置文件
    const appFormData = new FormData();
    appFormData.append("config", data);
    appFormData.append("createBy", creator);
    appFormData.append("isStart", true);
    try {
      const res = await addJob(appFormData);
      if (res.status === ResponseCode.OK) {
        messageApi.success(`新建成功！`);
        setTimeout(() => {
          setIsJobUpload(false);
        }, 500);
        getJobTable();
      }
    } catch (error) {
      messageApi.error(`新建失败，原因：${error.response.data.msg}！`);
    }
  };
  useEffect(() => {
    getJobTable();
  }, []);
  useEffect(() => {
  }, [currentTheme]);
  return <div className="child_content">
    <BreadCrumbCom className="create_bread" items={[
      { title: 'Ray', path: `/` },
      { title: 'RayJob', path: `/RayJob` },
    ]} />
    {contextHolder}
    <div className="service_content">
      <div className="service_table">
        <div className="service_table_top">
          <Form form={jobForm}>
            <Form.Item name="job_name">
              <Input.Search placeholder="请输入名称" onSearch={() => handleSearchRayJob()} autoComplete="off" style={{ width: 200 }} />
            </Form.Item>
          </Form>
          <div>
            <Dropdown
              menu={{ items }}
              open={isShowJobConfig}
              onOpenChange={handleChangeConfig}
              placement="bottom"
            >
              <Button className='primary_btn'>创建{isShowJobConfig ? <UpOutlined /> : <DownOutlined />} </Button>
            </Dropdown>
            <Button className='cancel_btn ml16' disabled={!multipleJobDeleteList.length} onClick={() => handleStartJob(multipleJobDeleteList)}>启动</Button>
            <Button className='cancel_btn ml16' disabled={!multipleJobDeleteList.length} onClick={() => handleStopJob(multipleJobDeleteList)}>终止</Button>
            <Button className='cancel_btn ml16' disabled={!multipleJobDeleteList.length} onClick={() => handleDeleteJob(multipleJobDeleteList)}>删除</Button>
          </div>
        </div>
        <ConfigProvider locale={zhCN}>
          <Table
            id='rayJobTable'
            rowSelection={rowSelection}
            columns={rayJobColumns}
            dataSource={rayJobTableData}
            onChange={handleRayJobTableChange}
            pagination={{
              className: 'page',
              current: rayJobPage,
              showTotal: (total) => `共${total}条`,
              showSizeChanger: true,
              showQuickJumper: true,
              pageSizeOptions: [10, 20, 50],
              onChange: page => setRayJobPage(page),
            }}
          />
        </ConfigProvider>
      </div>
    </div>
    <DeleteInfoModal
      title="删除RayJob"
      open={JobDelModalOpen}
      cancelFn={handleDelJobCancel}
      content={[
        '删除RayJob后将无法恢复，请谨慎操作。',
        `确定删除RayJob${selectJobNameList[0]}${selectJobNameList.length > 1 ? '等多条数据' : ''} 吗？`,
      ]}
      showCheck={true}
      isCheck={isJobDelCheck}
      checkFn={handleJobCheckFn}
      confirmFn={deleteJob} />
    <UploadConfigInfoModal
      open={isJobUpload}
      downloadType={'rayjob'}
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