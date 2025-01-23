/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import { Modal, Button, Checkbox, message, Upload } from 'antd';
import { DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import '@/styles/components/uploadConfig.less';
import { Fragment, useStore } from 'openinula';
import useLocalStorage from '@/hooks/useLocalStorage';
import { useCallback, useEffect, useState } from 'openinula';
/**
 * 
 * @param title 对话框标题
 * @param open 控制对话框打开
 * @param cancelFn 取消函数回调
 * @param content 对话框内容 数组！
 * @param confirmFn 确认回调
 * @param confirmText 确认按钮文本 默认可不填
 * @param showCheck 是否展示检查框(默认不展示)
 * @param isCheck 是否选中(默认不展示)
 * @param checkFn 选中回调(默认不展示)
 * @returns 
 */
export default function UploadConfigInfoModal({
  open,
  title,
  cancelText,
  downloadText,
  confirmText,
  cancelFn,
  uploadText,
  uploadtip,
}) {
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [fileList, setFileList] = useState([]);
  const props = {
    name: 'file',
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();                                
      newFileList.splice(index, 1);
      setFileList(newFileList);
    },
    beforeUpload: (file) => {
      const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isJpgOrPng || !isLt2M) {
        message.error(uploadtip);
      }
      setFileList([...fileList, file]);
      return false;;
    },
    progress: {
      strokeColor: {
        '0%': '#108ee9',
        '100%': '#87d068',
      },
      strokeWidth: 3,
      format: (percent) => percent && `${parseFloat(percent.toFixed(2))}%`,
    },
  };

  return <Modal getContainer={false} className={`modal_flex_uploadConfig ${currentTheme === 'dark' ? 'dark_box' : ''}`} open={open} title={title} onCancel={cancelFn} destroyOnClose
    footer={[
      <Fragment>
        <Button onClick={cancelFn}>{cancelText}</Button>
        <Button >{confirmText}</Button>
      </Fragment>,
    ]}>
    <div className='downloadContent'>
      <DownloadOutlined className='textColor' />
      <p className='textColor downloadText'>{downloadText}</p>
    </div>
    <div className='uploadContent'>
      <img src="" alt="" className='uploadContentImg' />
      <div className='uploadContentSelect'>
        <Upload {...props} maxCount={1}>
          <Button icon={<UploadOutlined />}>{uploadText}</Button>
        </Upload>
        <p className='uploadContentSelectTip'>{uploadtip}</p>
      </div>
    </div>
  </Modal>;
}