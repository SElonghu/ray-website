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
import { containerRouterPrefix, ResponseCode } from '../../common/constants';
import { useHistory, Link } from 'inula-router';
import { useCallback, useEffect, useState } from 'openinula';
import useLocalStorage from '@/hooks/useLocalStorage';
import '../../styles/rayJob.less';
import UploadConfigInfoModal from '@/components/UploadConfig';
export default function RayJob() {
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const cancelFn = () => {

  }
  useEffect(() => {

  }, [currentTheme]);
  return <div className="child_content">
    <BreadCrumbCom className="create_bread" items={[
      { title: 'Ray', path: `/RayJob` },
      { title: 'RayJob', path: `/` },
    ]} />
    <div className="overview_content">
      <UploadConfigInfoModal
        open={true}
        title={'上传配置'}
        cancelText={'取消'}
        cancelFn={cancelFn}
        confirmText={'上传并部署'}
        uploadText={'选择文件'}
        downloadText={'下载RayService模版'}
        uploadtip={'文件最大限制2M，支持上传png，jpg格式。'}
      />
    </div>
  </div>;
}