import { Modal, Button, Checkbox, message, Upload } from 'antd';
import { CopyOutlined, ExportOutlined, } from '@ant-design/icons';
import '@/styles/components/addYaml.less';
import { Fragment, useStore, createRef } from 'openinula';
import useLocalStorage from '@/hooks/useLocalStorage';
import CodeMirrorEditor from '@/components/CodeMirrorEditor';
import { useCallback, useEffect, useState } from 'openinula';
import { jsonToYaml, exportYamlOutPut } from '@/tools/utils';
import copy from 'copy-to-clipboard';
/**
 * 
 * @param cancelFn 取消函数回调
 * @param parentYaml 接收yaml值
 * @param getYaml 回传yaml值
 * @param isShowBtn 是否显示底部按钮
 * @param ifEditCode 是否可编辑代码框
 * @returns 
 */

export default function AddYaml({
  parentYaml,
  cancelFn,
  getYaml,
  isShowBtn,
  ifEditCode,
}) {
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [messageApi, contextHolder] = message.useMessage();
  const [paramsYamlData, setParamsYamlData] = useState(parentYaml);
  const childCodeMirrorRef = createRef(null);
  const handleChangeYaml = (yaml) => {
    setParamsYamlData(yaml);
  };
  const exportYaml = () => {
    exportYamlOutPut('Values', paramsYamlData);
    messageApi.success('导出成功');
  };
  const handleCopyYaml = () => {
    copy(paramsYamlData);
    messageApi.success('复制成功！');
  };
  const submitYaml = () => {
    getYaml(paramsYamlData);
  };
  return <div className='addYaml'>
    {contextHolder}
    <div className='addYamlContent' style={{ padding: isShowBtn ? '32px' : '0 32px' }}>
      <div className='addYamlTop'>
        <p className='addYamlTopTitle'>YAML</p>
        <div className='yaml_tools'>
          <div className='tool_word_group deployExport' onClick={exportYaml}>
            <ExportOutlined className='common_antd_icon primary_color' />
            <span>导出</span>
          </div>
          <div className='tool_word_group deployCopy' onClick={handleCopyYaml}>
            <CopyOutlined className='common_antd_icon primary_color' />
            <span>复制</span>
          </div>
        </div>
      </div>
      <CodeMirrorEditor
        isEdit={ifEditCode}
        yamlData={paramsYamlData}
        changeYaml={handleChangeYaml}
        ref={childCodeMirrorRef}
      />
    </div>
    {isShowBtn ?
      <div className='addYamlBtns'>
        <Button className='cancel_btn'>取消</Button>
        <Button className='primary_btn ml' onClick={submitYaml}>创建</Button>
        <Button className='primary_btn ml'>创建并启动</Button>
      </div>
      : ''}
  </div>;
}