/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import { Space, Select, Checkbox, Table, Button, Form, message, Input, Popconfirm, ConfigProvider } from 'antd';
import zhCN from 'antd/es/locale/zh_CN';
import { ResponseCode } from '@/common/constants';
import { useHistory } from 'inula-router';
import Inula, { useEffect, useState, useContext, useRef } from 'openinula';
import { PlusCircleOutlined, DeleteOutlined } from '@ant-design/icons';
import useLocalStorage from '@/hooks/useLocalStorage';
import { workHeadConfigTh, jsonToYaml, yamlTojson } from '@/tools/utils';
import { npuTypeOption, addFormDefault, addFormWorkGroupData } from '@/common/constants';
import { addCluster } from '@/api/rayApi.js';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import '@/styles/components/codeMirrorEditor.less';
export default function RayClusterAddForm() {
  const history = useHistory();
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const creator = JSON.parse(localStorage.getItem('user')).name || '';
  const [messageApi, contextHolder] = message.useMessage();
  const [addClusterForm] = Form.useForm();
  const [isWorkCreate, setIsWorkCreate] = useState(false);
  const [isHeadCreate, setIsHeadCreate] = useState(false);
  const [isStart, setIsStart] = useState(false);
  const [headVolumesYaml, setHeadVolumesYaml] = useState();// headVolumes配置
  const [headVolumeMountsYaml, setHeadVolumeMountsYaml] = useState();// headVolumeMounts配置
  const [workVolumesYaml, setWorkVolumesYaml] = useState();// workVolumes配置
  const [workVolumeMountsYaml, setWorkVolumeMountsYaml] = useState();// workVolumeMounts配置
  // head节点规格配置操作
  const EditableContextHead = Inula.createContext(null);
  const EditableRowHead = ({ index, ...props }) => {
    const [form] = Form.useForm();
    return (
      <Form form={form} component={false}>
        <EditableContextHead.Provider value={form}>
          <tr {...props} />
        </EditableContextHead.Provider>
      </Form>
    );
  };
  const EditableCellHead = ({
    title,
    editable,
    children,
    dataIndex,
    record,
    handleSaveHeadTable,
    ...restProps
  }) => {
    const [editing, setEditing] = useState(false);
    const inputRef = useRef(null);
    const selectRef = useRef(null);
    const form = useContext(EditableContextHead);
    useEffect(() => {
      if (editing) {
        inputRef.current?.focus();
        selectRef.current?.focus();
      }
    }, [editing]);
    const toggleEdit = () => {
      setEditing(!editing);
      form.setFieldsValue({
        [dataIndex]: record[dataIndex],
      });
    };
    const save = async () => {
      try {
        const values = await form.validateFields();
        toggleEdit();
        handleSaveHeadTable({
          ...record,
          ...values,
        });
      } catch (errInfo) {
      }
    };

    let childNode = children;
    if (editable) {
      childNode = editing ? (
        <Form.Item
          style={{ margin: 0 }}
          name={dataIndex}
          rules={[{ validator: title === '节点配置名称' || title === 'NPU类型' ? '' : validateHead }]}
        >
          {title !== 'NPU类型' ? <Input ref={inputRef} onBlur={save} /> :
            <Select
              ref={selectRef}
              onBlur={save}
              style={{ width: 120 }}
              options={npuTypeOption}
            />
          }
        </Form.Item>
      ) : (
        <div
          className="editable-cell-value-wrap"
          style={{
            paddingInlineEnd: 24,
          }}
          onClick={toggleEdit}
        >
          {children}
        </div>
      );
    }
    return <td {...restProps}>{childNode}</td>;
  };

  const validateHead = async (_rule, value) => {
    const regex = /^\d+$/;
    if (value && !regex.test(value)) {
      return Promise.reject(new Error(`${workHeadConfigTh(_rule.field)}类型应为数字！`));
    } else {
      return Promise.resolve();
    }
  };
  const [clusterHeadTableData, setClusterHeadTableData] = useState([
    {
      key: '0',
      nodeType: 'head',
      nodeConfigName: '--',
      npu: '--',
      cpu: '--',
      memory: '--',
      maxCopy: '--',
      minCopy: '--',
      npuType: '--',
    },
  ]);
  const defaultClusterHeadlTable = [
    {
      title: '节点类型',
      dataIndex: 'nodeType',
      render: (_, record) => record.nodeType || '--',
    },
    {
      title: '节点配置名称',
      dataIndex: 'nodeConfigName',
      editable: false,
      render: (_, record) => record.nodeConfigName || '--',
    },
    {
      title: 'NPU （卡）',
      dataIndex: 'npu',
      editable: true,
      render: (_, record) => record.npu || '--',
    },
    {
      title: 'CPU (Core)',
      dataIndex: 'cpu',
      editable: true,
      render: (_, record) => record.cpu || '--',
    },
    {
      title: '内存 (G)',
      dataIndex: 'memory',
      editable: true,
      render: (_, record) => record.memory || '--',
    },
    {
      title: '最大副本数',
      dataIndex: 'maxCopy',
      editable: false,
      render: (_, record) => record.maxCopy || '--',
    },
    {
      title: '最小副本数',
      dataIndex: 'minCopy',
      editable: false,
      render: (_, record) => record.minCopy || '--',
    },
    {
      title: 'NPU类型',
      dataIndex: 'npuType',
      editable: true,
      render: (_, record) => record.npuType || '--',
    },
  ];
  const handleSaveHeadTable = (row) => {
    const newData = [...clusterWorkTableData];
    const index = newData.findIndex((item) => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    setClusterHeadTableData(newData);
  };
  const headComponents = {
    body: {
      row: EditableRowHead,
      cell: EditableCellHead,
    },
  };
  const headColumns = defaultClusterHeadlTable.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex,
        title: col.title,
        handleSaveHeadTable,
      }),
    };
  });

  //添加work节点规格配置操作
  const EditableContext = Inula.createContext(null);
  const EditableRow = ({ index, ...props }) => {
    const [form] = Form.useForm();
    return (
      <Form form={form} component={false}>
        <EditableContext.Provider value={form}>
          <tr {...props} />
        </EditableContext.Provider>
      </Form>
    );
  };
  const EditableCell = ({
    title,
    editable,
    children,
    dataIndex,
    record,
    handleSaveWorkTable,
    ...restProps
  }) => {
    const [editing, setEditing] = useState(false);
    const inputRef = useRef(null);
    const selectRef = useRef(null);
    const form = useContext(EditableContext);
    useEffect(() => {
      if (editing) {
        inputRef.current?.focus();
      }
    }, [editing]);
    const toggleEdit = () => {
      setEditing(!editing);
      form.setFieldsValue({
        [dataIndex]: record[dataIndex],
      });
    };
    const save = async () => {
      try {
        const values = await form.validateFields();
        toggleEdit();
        handleSaveWorkTable({
          ...record,
          ...values,
        });
      } catch (errInfo) {
      }
    };

    let childNode = children;
    if (editable) {
      childNode = editing ? (
        <Form.Item
          style={{ margin: 0 }}
          name={dataIndex}
          rules={[{ validator: title === '节点配置名称' || title === 'NPU类型' ? '' : validateWork }]}
        >
          {title !== 'NPU类型' ? <Input ref={inputRef} onPressEnter={save} onBlur={save} /> :
            <Select
              ref={selectRef}
              onBlur={save}
              style={{ width: 120 }}
              options={npuTypeOption}
            />
          }
        </Form.Item>
      ) : (
        <div
          className="editable-cell-value-wrap"
          style={{
            paddingInlineEnd: 24,
          }}
          onClick={toggleEdit}
        >
          {children}
        </div>
      );
    }
    return <td {...restProps}>{childNode}</td>;
  };

  const validateWork = async (_rule, value) => {
    const regex = /^\d+$/;
    if (value && !regex.test(value)) {
      return Promise.reject(new Error(`${workHeadConfigTh(_rule.field)}类型应为数字！`));
    } else {
      return Promise.resolve();
    }
  };
  const [clusterWorkTableData, setClusterWorkTableData] = useState([
    {
      key: '0',
      nodeType: 'worker',
      nodeConfigName: '--',
      npu: '--',
      cpu: '--',
      memory: '--',
      maxCopy: 8,
      minCopy: 0,
      npuType: '--',
    },
  ]);
  const [count, setCount] = useState(1);
  const handleDeleteWorkTable = (key) => {
    const newData = clusterWorkTableData.filter((item) => item.key !== key);
    setClusterWorkTableData(newData);
  };
  const defaultClusterWorklTable = [
    {
      title: '节点类型',
      dataIndex: 'nodeType',
      render: (_, record) => record.nodeType || '--',
    },
    {
      title: '节点配置名称',
      dataIndex: 'nodeConfigName',
      editable: true,
      render: (_, record) => record.nodeConfigName || '--',
    },
    {
      title: 'NPU （卡）',
      dataIndex: 'npu',
      editable: true,
      render: (_, record) => record.npu || '--',
    },
    {
      title: 'CPU (Core)',
      dataIndex: 'cpu',
      editable: true,
      render: (_, record) => record.cpu || '--',
    },
    {
      title: '内存 (G)',
      dataIndex: 'memory',
      editable: true,
      render: (_, record) => record.memory || '--',
    },
    {
      title: '最大副本数',
      dataIndex: 'maxCopy',
      editable: true,
      render: (_, record) => record.maxCopy || 8,
    },
    {
      title: '最小副本数',
      dataIndex: 'minCopy',
      editable: true,
      render: (_, record) => record.minCopy || 0,
    },
    {
      title: 'NPU类型',
      dataIndex: 'npuType',
      editable: true,
      render: (_, record) => record.npuType || '--',
    },
    {
      title: '操作',
      dataIndex: 'operation',
      render: (_, record) =>
        clusterWorkTableData.length > 1 ? (
          <ConfigProvider locale={zhCN}>
            <Popconfirm title="确认删除?" onConfirm={() => handleDeleteWorkTable(record.key)}>
              <DeleteOutlined style={{ color: '#346ac4' }} />
            </Popconfirm>
          </ConfigProvider>
        ) : <DeleteOutlined style={{ color: '#89939b' }} />,
    },
  ];
  const handleAddWorkTable = () => {
    const newData = {
      key: count,
      nodeType: 'worker',
      nodeConfigName: '--',
      npu: '--',
      cpu: '--',
      memory: '--',
      maxCopy: 8,
      minCopy: 0,
      npuType: '--',
    };
    setClusterWorkTableData([...clusterWorkTableData, newData]);
    setCount(count + 1);
  };
  const handleSaveWorkTable = (row) => {
    const newData = [...clusterWorkTableData];
    const index = newData.findIndex((item) => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    setClusterWorkTableData(newData);
  };
  const workComponents = {
    body: {
      row: EditableRow,
      cell: EditableCell,
    },
  };
  const workColumns = defaultClusterWorklTable.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex,
        title: col.title,
        handleSaveWorkTable,
      }),
    };
  });

  const onFinish = (data) => {
    setIsStart(data);
    if (isWorkCreate && isHeadCreate) {
      submitAdd(data);
    } else {
      messageApi.error('表单格式有问题，请重新填写！')
    }
  };
  // 调用创建接口
  const submitAdd = async (data) => {
    let clustetFormData = addFormDefault;
    clustetFormData.metadata.name = addClusterForm.getFieldsValue().clusterName;
    clustetFormData.spec.rayVersion = addClusterForm.getFieldsValue().rayVersion;
    if (addClusterForm.getFieldsValue().check) {
      if (Object.prototype.hasOwnProperty.call(clustetFormData.spec.headGroupSpec.rayStartParams, 'num-cpus')) {
        delete clustetFormData.spec.headGroupSpec.rayStartParams['num-cpus'];
      }
      if (clusterHeadTableData[0].npu !== '--') {
        clustetFormData.spec.headGroupSpec.rayStartParams.resources = `{"NPU":${clusterHeadTableData[0].npu}}`;
      } else {
        clustetFormData.spec.headGroupSpec.rayStartParams.resources = {};
      }
      if (clusterHeadTableData[0].npuType !== '--') {
        clustetFormData.spec.headGroupSpec.template.spec.containers[0]['schedulerName'] = 'volcano';
      }
    } else {
      clustetFormData.spec.headGroupSpec.rayStartParams['num-cpus'] = '0';
      clustetFormData.spec.headGroupSpec.rayStartParams.resources = {};
    }
    clustetFormData.spec.headGroupSpec.template.spec.containers[0].image = `${addClusterForm.getFieldsValue().clusterImagename}:${addClusterForm.getFieldsValue().clusterImageversion}`;
    clustetFormData.spec.headGroupSpec.template.spec.containers[0].resources['limits']['cpu'] = clusterHeadTableData[0].cpu;
    clustetFormData.spec.headGroupSpec.template.spec.containers[0].resources['limits']['memory'] = `${clusterHeadTableData[0].memory}G`;
    clustetFormData.spec.headGroupSpec.template.spec.containers[0].resources['requests']['cpu'] = clusterHeadTableData[0].cpu;
    clustetFormData.spec.headGroupSpec.template.spec.containers[0].resources['requests']['memory'] = `${clusterHeadTableData[0].memory}G`;
    if (addClusterForm.getFieldsValue().headVolumes) {
      clustetFormData.spec.headGroupSpec.template.spec['volumes'] = [yamlTojson(addClusterForm.getFieldsValue().headVolumes)];
    }
    if (addClusterForm.getFieldsValue().headVolumeMounts) {
      clustetFormData.spec.headGroupSpec.template.spec.containers[0]['volumeMounts'] = [yamlTojson(addClusterForm.getFieldsValue().headVolumeMounts)];
    }
    if (clusterHeadTableData[0].npu !== '--') {
      clustetFormData.spec.headGroupSpec.template.spec.containers[0].resources['limits'][clusterHeadTableData[0].npuType] = clusterHeadTableData[0].npu;
      clustetFormData.spec.headGroupSpec.template.spec.containers[0].resources['requests'][clusterHeadTableData[0].npuType] = clusterHeadTableData[0].npu;
    }
    clustetFormData.spec.headGroupSpec.template.spec.containers[0].env = addClusterForm.getFieldsValue().headEnv;
    let workGroupSpecs = [];
    clusterWorkTableData.forEach(item => {
      let defaultWorkSingleData = addFormWorkGroupData;
      defaultWorkSingleData.maxReplicas = item.maxCopy;
      defaultWorkSingleData.minReplicas = item.minCopy;
      defaultWorkSingleData.rayStartParams['num-cpus'] = '0';
      defaultWorkSingleData.template.spec.containers[0].name = item.nodeConfigName;
      defaultWorkSingleData.template.spec.containers[0].image = `${addClusterForm.getFieldsValue().clusterImagename}:${addClusterForm.getFieldsValue().clusterImageversion}`;
      defaultWorkSingleData.template.spec.containers[0].resources['limits']['cpu'] = item.cpu;
      defaultWorkSingleData.template.spec.containers[0].resources['limits']['memory'] = `${item.memory}G`;
      defaultWorkSingleData.template.spec.containers[0].resources['requests']['cpu'] = item.cpu;
      defaultWorkSingleData.template.spec.containers[0].resources['requests']['memory'] = `${item.memory}G`;
      if (item.npu !== '--') {
        defaultWorkSingleData.template.spec.containers[0].resources['limits'][item.npuType] = item.npu;
        defaultWorkSingleData.template.spec.containers[0].resources['requests'][item.npuType] = item.npu;
      }
      defaultWorkSingleData.template.spec.containers[0].env = addClusterForm.getFieldsValue().workEnv;

      if (addClusterForm.getFieldsValue().workVolumes) {
        defaultWorkSingleData.template.spec['volumes'] = [yamlTojson(addClusterForm.getFieldsValue().workVolumes)];
      }
      if (addClusterForm.getFieldsValue().workVolumeMounts) {
        defaultWorkSingleData.template.spec.containers[0]['volumeMounts'] = [yamlTojson(addClusterForm.getFieldsValue().workVolumeMounts)];
      }
      workGroupSpecs.push(defaultWorkSingleData);
    });
    clustetFormData.spec.workerGroupSpecs = workGroupSpecs;
    const appFormData = new FormData();
    appFormData.append("config", jsonToYaml(JSON.stringify(clustetFormData)));
    appFormData.append("createBy", creator);
    appFormData.append("isStart", data);
    try {
      const res = await addCluster(appFormData);
      if (res.status === ResponseCode.OK) {
        messageApi.success(`新建成功！`);
        setTimeout(() => {
          history.push('/RayCluster');
        }, 500);
      }
    } catch (e) {
      messageApi.error(`新建失败！原因：${e.response.data.msg}`);
    }
  };
  useEffect(() => {
    let checkWorkvalue = [];
    clusterWorkTableData.forEach(item => {
      let value = item.nodeConfigName == '--' || item.cpu == '--' || item.memory == '--' || (item.npu !== '--' && item.npuType === '--') || (item.npuType !== '--' && item.npu === '--');
      if (value) {
        checkWorkvalue.push('false');
      } else {
        checkWorkvalue.push('true');
      }
    });
    if (checkWorkvalue.includes('false')) {
      setIsWorkCreate(false);
    } else {
      setIsWorkCreate(true);
    }
  }, [clusterWorkTableData]);
  useEffect(() => {
    let checkHeadvalue = [];
    clusterHeadTableData.forEach(item => {
      let value = item.cpu == '--' || item.memory == '--' || (item.npu !== '--' && item.npuType === '--') || (item.npuType !== '--' && item.npu === '--');
      if (value) {
        checkHeadvalue.push('false');
      } else {
        checkHeadvalue.push('true');
      }
    });
    if (checkHeadvalue.includes('false')) {
      setIsHeadCreate(false);
    } else {
      setIsHeadCreate(true);
    }
  }, [clusterHeadTableData]);
  useEffect(() => {
  }, [currentTheme]);
  return <div className='rayAddForm'>
    {contextHolder}
    <div className='rayAddFormContent'>
      <Form form={addClusterForm}
        initialValues={{ remember: true }}
        autoComplete="off"
        layout={'vertical'}
      >
        <div className='rayAddForm_info'>
          <p className='rayAddForm_info_title'>基本信息</p>
          <div className='rayAddForm_images'>
            <Form.Item
              label="集群名称"
              name="clusterName"
              rules={[{ required: true, message: '请输入!' }]}
            >
              <Input showCount maxLength={256} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              label="Ray版本"
              name="rayVersion"
              rules={[{ required: true, message: '请输入!' }]}
            >
              <Input showCount maxLength={256} style={{ width: '100%' }} />
            </Form.Item>
          </div>
        </div>
        <div className='rayAddForm_info'>
          <p className='rayAddForm_info_title'>算法框架</p>
          <div className='rayAddForm_images'>
            <Form.Item
              label="镜像名称"
              name="clusterImagename"
              rules={[{ required: true, message: '请输入镜像名称!' }]}
            >
              <Input placeholder='请先输入' style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              label="镜像版本"
              name="clusterImageversion"
              rules={[{ required: true, message: '请输入镜像版本!' }]}
            >
              <Input placeholder='请先输入镜像名称' style={{ width: '100%' }} />
            </Form.Item>
          </div>
        </div>
        <div className='rayAddForm_info'>
          <p className='rayAddForm_head rayAddForm_head_bold'>head节点规格配置</p>
          <p style={{ color: 'red', fontSize: '12px', marginBottom: '8px' }}>注：CPU、内存为必填项且CPU、内存为大于0的数字，NPU卡和NPU类型必须同时不填或者同时填入且值不为'--'</p>
          <Form.Item label="" >
            <Table
              components={headComponents}
              rowClassName={() => 'editable-row'}
              bordered
              dataSource={clusterHeadTableData}
              columns={headColumns}
              pagination={false}
            />
          </Form.Item>
          <Form.Item label="" name="check" valuePropName="checked">
            <Checkbox >允许头节点处理换工作负载</Checkbox>
          </Form.Item>
          <div className='volumesContent' style={{ marginTop: '32px' }}>
            <p>volumes</p>
            <p>volumeMounts</p>
          </div>
          <div className='rayAddForm_images'>
            <Form.Item name="headVolumes" label="">
              <CodeMirror
                value={headVolumesYaml}
                extensions={[javascript()]}
                onChange={(value, viewUpdate) => setHeadVolumesYaml(value)}
              />
            </Form.Item>
            <Form.Item name="headVolumeMounts" label="">
              <CodeMirror
                value={headVolumeMountsYaml}
                extensions={[javascript()]}
                onChange={(value, viewUpdate) => setHeadVolumeMountsYaml(value)}
              />
            </Form.Item>
          </div>
          <p className='rayAddForm_head_environment_title'>环境变量</p>
          <Form.List name="headEnv">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Space
                    key={key}
                    style={{
                      display: 'flex',
                    }}
                    align="baseline"
                  >
                    <Form.Item
                      {...restField}
                      name={[name, 'name']}
                      rules={[
                        {
                          required: true,
                          message: '请输入名称',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="请输入名称" />
                    </Form.Item>
                    <p className='list_equal'>=</p>
                    <Form.Item
                      {...restField}
                      name={[name, 'value']}
                      rules={[
                        {
                          required: true,
                          message: '请输入值',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="请输入值" />
                    </Form.Item>
                    <DeleteOutlined style={{ color: '#346ac4' }} onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item>
                  <p className='rayAddForm_head_environment' onClick={() => add()}><span style={{ marginRight: '4px' }}><PlusCircleOutlined /></span>添加环境变量</p>
                </Form.Item>
              </>
            )}
          </Form.List>
        </div>
        <div className='rayAddForm_info'>
          <p className='rayAddForm_head rayAddForm_head_bold'>worker节点规格配置</p>
          <p style={{ color: 'red', fontSize: '12px', marginBottom: '8px' }}>注：节点配置名称、CPU、内存为必填项且CPU、内存为大于0的数字，NPU卡和NPU类型必须同时不填或者同时填入且值不为'--'</p>
          <Table
            components={workComponents}
            rowClassName={() => 'editable-row'}
            bordered
            dataSource={clusterWorkTableData}
            columns={workColumns}
            pagination={true}
          />
          <Button
            className='rayAddForm_work_add_button'
            onClick={handleAddWorkTable}
            type="dashed"
            icon={<PlusCircleOutlined />}
          >
            添加节点配置
          </Button>
          <div className='volumesContent' style={{ marginTop: '32px' }}>
            <p>volumes</p>
            <p>volumeMounts</p>
          </div>
          <div className='rayAddForm_images'>
            <Form.Item name="workVolumes" label="">
              <CodeMirror
                value={workVolumesYaml}
                extensions={[javascript()]}
                onChange={(value, viewUpdate) => setWorkVolumesYaml(value)}
              />
            </Form.Item>
            <Form.Item name="workVolumeMounts" label="">
              <CodeMirror
                value={workVolumeMountsYaml}
                extensions={[javascript()]}
                onChange={(value, viewUpdate) => setWorkVolumeMountsYaml(value)}
              />
            </Form.Item>
          </div>
          <p className='rayAddForm_head_environment_title'>环境变量</p>
          <Form.List name="workEnv">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Space
                    key={key}
                    style={{
                      display: 'flex',
                    }}
                    align="baseline"
                  >
                    <Form.Item
                      {...restField}
                      name={[name, 'name']}
                      rules={[
                        {
                          required: true,
                          message: '请输入名称',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="请输入名称" />
                    </Form.Item>
                    <p className='list_equal'>=</p>
                    <Form.Item
                      {...restField}
                      name={[name, 'value']}
                      rules={[
                        {
                          required: true,
                          message: '请输入值',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="请输入值" />
                    </Form.Item>
                    <DeleteOutlined style={{ color: '#346ac4' }} onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item>
                  <p className='rayAddForm_head_environment' onClick={() => add()}><span style={{ marginRight: '4px' }}><PlusCircleOutlined /></span>添加环境变量</p>
                </Form.Item>
              </>
            )}
          </Form.List>
        </div>
        <div className='rayAddFormButtons'>
          <Button className='cancel_btn'>取消</Button>
          <Button className='primary_btn ml' htmlType='submit' onClick={() => onFinish(false)}>创建</Button>
          <Button className='primary_btn ml' htmlType='submit' onClick={() => onFinish(true)}>创建并启动</Button>
        </div>
      </Form>
    </div>
  </div>;
}