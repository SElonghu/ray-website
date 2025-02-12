/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import { Space, Select, Checkbox, Table, Button, Form, Radio, InputNumber, Input, Popconfirm } from 'antd';
import BreadCrumbCom from '@/components/BreadCrumbCom';
import { containerRouterPrefix, ResponseCode } from '@/common/constants';
import { useHistory, Link } from 'inula-router';
import Inula, { useCallback, useEffect, useState, createRef, useContext, useRef } from 'openinula';
import { PlusCircleOutlined, DeleteOutlined } from '@ant-design/icons';
import useLocalStorage from '@/hooks/useLocalStorage';
import CodeMirrorEditor from '@/components/CodeMirrorEditor';

export default function RayJobAddForm() {
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [addJobForm] = Form.useForm();
  const childCodeMirrorRef = createRef(null);
  const [paramsYamlData, setParamsYamlData] = useState();
  const [isClickVersion, setIsClickVersion] = useState(true);
  const [imagenameOption, setImagenameOption] = useState(
    [
      {
        value: 'Yiminghe',
        label: 'yiminghe',
      }
    ]
  )
  const [imageversionOption, setImageversionOption] = useState(
    [
      {
        value: 'Yiminghe',
        label: 'yiminghe',
      }
    ]
  )
  const getHeadConfigNpu = () => {
  };
  const onChangeHeadNode = () => {

  };
  const headConfigColumns = [
    {
      title: '节点类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => <p>{type}</p>,
    },
    {
      title: '节点配置名称',
      dataIndex: 'name',
      key: 'name',
      render: (name) => <p>{name}</p>,
    },
    {
      title: 'NPU (卡)',
      dataIndex: 'npu',
      key: 'npu',
      render: () => <Input onChange={() => getHeadConfigNpu()} placeholder='请填写' />,
    },
    {
      title: 'CPU (Core)',
      dataIndex: 'cpu',
      key: 'cpu',
      editable: true,
      render: () => <Input placeholder='请填写' />
    },
    {
      title: '内存 (G)',
      dataIndex: 'memory',
      key: 'memory',
      editable: true,
      render: () => <Input placeholder='请填写' />
    },
    {
      title: '最大副本数',
      dataIndex: 'maxCopy',
      key: 'maxCopy',
      render: (maxCopy) => <p>{maxCopy}</p>,
    },
    {
      title: '最小副本数',
      dataIndex: 'minCopy',
      key: 'minCopy',
      render: (minCopy) => <p>{minCopy}</p>,
    },
    {
      title: 'NPU类型',
      dataIndex: 'npuType',
      key: 'npuType',
      render: (minCopy) => <Select
        allowClear
        placeholder="请选择"
        onChange={handleChangeIamgename}
        options={imagenameOption}
      />,
    },
  ];
  const headConfigData = [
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
  const handleChangeIamgename = (value) => {
    console.log(`selected ${value}`);
    if (value) {
      setIsClickVersion(false);
    } else {
      setIsClickVersion(true);
      if (addJobForm.getFieldValue('serviceImageversion')) {
        console.log(addJobForm.getFieldValue('serviceImageversion'))
        addJobForm.setFieldValue('serviceImageversion', '');
      }
    }
  };
  const handleChangeImageversion = (value) => {
    console.log(`selected ${value}`);
  };
  const onFinish = (values) => {
    console.log('Success:', values);
  };
  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };
  // 添加节点规格配置操作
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
    handleSave,
    ...restProps
  }) => {
    const [editing, setEditing] = useState(false);
    const inputRef = useRef(null);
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
        handleSave({
          ...record,
          ...values,
        });
      } catch (errInfo) {
        console.log('Save failed:', errInfo);
      }
    };
    let childNode = children;
    if (editable) {
      childNode = editing ? (
        <Form.Item
          style={{
            margin: 0,
          }}
          name={dataIndex}
          rules={[
            {
              required: true,
              message: `${title} is required.`,
            },
          ]}
        >
          {title !== 'NPU类型' ? <Input ref={inputRef} onPressEnter={save} onBlur={save} /> :
            <Select
              style={{ width: 120 }}
              options={[
                {
                  value: 'jack',
                  label: 'Jack',
                },
                {
                  value: 'lucy',
                  label: 'Lucy',
                },
              ]}
            />}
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
  const [jobWorkTableData, setJobWorkTableData] = useState([
    {
      key: '0',
      nodeType: 'worker',
      nodeConfigName: '节点配置名称',
      npu: 0,
      cpu: 0,
      memory: 0,
      maxCopy: 0,
      minCopy: 0,
      npuType: '1',
    },
  ]);
  const [count, setCount] = useState(1);
  const handleDeleteWorkTable = (key) => {
    const newData = jobWorkTableData.filter((item) => item.key !== key);
    setJobWorkTableData(newData);
  };
  const defaultJobWorklTable = [
    {
      title: '节点类型',
      dataIndex: 'nodeType',
      width: '30%',
    },
    {
      title: '节点配置名称',
      dataIndex: 'nodeConfigName',
    },
    {
      title: 'NPU （卡）',
      dataIndex: 'npu',
      editable: true,
    },
    {
      title: 'CPU (Core)',
      dataIndex: 'cpu',
      editable: true,
    },
    {
      title: '内存 (G)',
      dataIndex: 'memory',
      editable: true,
    },
    {
      title: '最大副本数',
      dataIndex: 'maxCopy',
      editable: true,
    },
    {
      title: '最小副本数',
      dataIndex: 'minCopy',
      editable: true,
    },
    {
      title: 'NPU类型',
      dataIndex: 'npuType',
      editable: true,
    },
    {
      title: '操作',
      dataIndex: 'operation',
      render: (_, record) =>
        jobWorkTableData.length >= 1 ? (
          <Popconfirm title="确认删除?" onConfirm={() => handleDeleteWorkTable(record.key)}>
            <DeleteOutlined style={{ color: '#346ac4' }} />
          </Popconfirm>
        ) : null,
    },
  ];
  const handleAddWorkTable = () => {
    const newData = {
      key: count,
      nodeType: 'worker',
      nodeConfigName: '节点配置名称',
      npu: '',
      cpu: '',
      memory: '',
      maxCopy: '',
      minCopy: '',
      npuType: '',
    };
    setJobWorkTableData([...jobWorkTableData, newData]);
    setCount(count + 1);
  };
  const handleSaveWorkTable = (row) => {
    const newData = [...jobWorkTableData];
    const index = newData.findIndex((item) => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    setJobWorkTableData(newData);
  };
  const workComponents = {
    body: {
      row: EditableRow,
      cell: EditableCell,
    },
  };
  const workColumns = defaultJobWorklTable.map((col) => {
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
  useEffect(() => {
  }, [currentTheme]);
  return <div className='rayAddForm'>
    <div className='rayAddFormContent'>
      <Form form={addJobForm}
        initialValues={{ remember: true }}
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
        autoComplete="off"
        layout={'vertical'}
      >
        <div className='rayAddForm_info'>
          <p className='rayAddForm_info_title'>基本信息</p>
          <div className='rayAddForm_info_horizontal'>
            <Form.Item
              label="集群名称"
              name="jobName"
              rules={[{ required: true, message: '请输入!' }]}
            >
              <Input showCount maxLength={256} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              label="程序入口"
              name="programEntry"
              rules={[{ required: true, message: '请输入!' }]}
            >
              <Input showCount maxLength={256} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <div className='rayAddForm_info_horizontal'>
            <Form.Item
              label="Job提交模式"
            >
              <Radio.Group
                options={[
                  { value: 'k8s', label: 'K8sJobMode', },
                  { value: 'http', label: 'HTTPMode', },
                ]}
              />
            </Form.Item>
            <Form.Item
              label="程序入口Cpu数量 "
              name="programEntryNum"
            >
              <InputNumber min={1} max={256} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <p className='rayAddForm_head_environment_title' style={{ marginTop: '0' }}>程序入口资源</p>
          <Form.List name="entryResource">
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
                      name={[name, 'first']}
                      rules={[
                        {
                          required: true,
                          message: 'Missing first name',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="First Name" />
                    </Form.Item>
                    <p className='list_equal'>=</p>
                    <Form.Item
                      {...restField}
                      name={[name, 'last']}
                      rules={[
                        {
                          required: true,
                          message: 'Missing last name',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="Last Name" />
                    </Form.Item>
                    <DeleteOutlined style={{ color: '#346ac4' }} onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item>
                  <p className='rayAddForm_head_environment' onClick={() => add()}><span style={{ marginRight: '4px' }}><PlusCircleOutlined /></span>添加资源配置</p>
                </Form.Item>
              </>
            )}
          </Form.List>
          <p className='rayAddForm_head_environment_title'>其他RayJob配置</p>
          <Form.List name="otherConfig">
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
                      name={[name, 'first']}
                      rules={[
                        {
                          required: true,
                          message: 'Missing first name',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="First Name" />
                    </Form.Item>
                    <p className='list_equal'>=</p>
                    <Form.Item
                      {...restField}
                      name={[name, 'last']}
                      rules={[
                        {
                          required: true,
                          message: 'Missing last name',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="Last Name" />
                    </Form.Item>
                    <DeleteOutlined style={{ color: '#346ac4' }} onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item>
                  <p className='rayAddForm_head_environment' onClick={() => add()}><span style={{ marginRight: '4px' }}><PlusCircleOutlined /></span>添加其他配置</p>
                </Form.Item>
              </>
            )}
          </Form.List>
        </div>
        <div className='rayAddForm_info'>
          <p className='rayAddForm_info_title'>Ray集群配置</p>
          <div className='rayAddForm_images'>
            <Form.Item
              label="镜像名称"
              name="serviceImagename"
              rules={[{ required: true, message: '请输入镜像名称!' }]}
            >
              <Select
                allowClear
                placeholder="请选择"
                onChange={handleChangeIamgename}
                options={imagenameOption}
              />
            </Form.Item>
            <Form.Item
              label="镜像版本"
              name="serviceImageversion"
              rules={[{ required: true, message: '请输入镜像版本!' }]}
            >
              <Select
                allowClear
                disabled={isClickVersion}
                placeholder="请先选择镜像名称"
                onChange={handleChangeImageversion}
                options={imageversionOption}
              />
            </Form.Item>
          </div>
          <p className='rayAddForm_head'>head节点规格配置</p>
          <Form.Item
            label=""
            name="serviceHeadConfig"
          >
            <Table columns={headConfigColumns} pagination={false} dataSource={headConfigData} />
          </Form.Item>
          <Checkbox onChange={onChangeHeadNode}>允许头节点处理换工作负载</Checkbox>
          <p className='rayAddForm_head_environment_title'>环境变量</p>
          <Form.List name="users">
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
                      name={[name, 'first']}
                      rules={[
                        {
                          required: true,
                          message: 'Missing first name',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="First Name" />
                    </Form.Item>
                    <p className='list_equal'>=</p>
                    <Form.Item
                      {...restField}
                      name={[name, 'last']}
                      rules={[
                        {
                          required: true,
                          message: 'Missing last name',
                        },
                      ]}
                    >
                      <Input style={{ width: '320px' }} placeholder="Last Name" />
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
          <p className='split_line'></p>
          <div>
            <Table
              components={workComponents}
              rowClassName={() => 'editable-row'}
              bordered
              dataSource={jobWorkTableData}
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
            <p className='rayAddForm_head_environment_title'>环境变量</p>
            <Form.List name="workEnvironment">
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
                        name={[name, 'key']}
                        rules={[
                          {
                            required: true,
                            message: 'Missing first name',
                          },
                        ]}
                      >
                        <Input style={{ width: '320px' }} placeholder="First Name" />
                      </Form.Item>
                      <p className='list_equal'>=</p>
                      <Form.Item
                        {...restField}
                        name={[name, 'value']}
                        rules={[
                          {
                            required: true,
                            message: 'Missing last name',
                          },
                        ]}
                      >
                        <Input style={{ width: '320px' }} placeholder="Last Name" />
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
        </div>
      </Form>
    </div>
    <div className='rayAddFormButtons'>
      <Button className='cancel_btn'>取消</Button>
      <Button className='primary_btn ml'>创建</Button>
      <Button className='primary_btn ml'>创建并启动</Button>
    </div>
  </div>;
}