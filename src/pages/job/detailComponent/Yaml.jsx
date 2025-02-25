/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import { ResponseCode } from '@/common/constants';
import { useLocation } from 'inula-router';
import { message } from 'antd';
import { useEffect, useState } from 'openinula';
import useLocalStorage from '@/hooks/useLocalStorage';
import '@/styles/rayServiceDetail.less';
import AddYaml from '@/components/AddYaml';
import { getJobDetail } from '@/api/rayApi.js';
export default function Yaml() {
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const [messageApi, contextHolder] = message.useMessage();
  const location = useLocation();
  const jobName = location.state.name;
  const jobNameSpace = location.state.namespace;
  const [yamlData, setYamlData] = useState();
  const getClusterInfo = async () => {
    try {
      const res = await getJobDetail(jobNameSpace, jobName);
      if (res.status === ResponseCode.OK) {
        setYamlData(res.data.data.config_detail)
      }
    } catch (error) {
      if (error.response.status === ResponseCode.Forbidden) {
        messageApi.error('操作失败，当前用户没有操作权限，请联系管理员添加权限!');
      } else {
        messageApi.error(`获取${jobName}详情失败！`);
      }
    }
  };
  useEffect(() => {
    getClusterInfo();
  }, []);
  useEffect(() => {
  }, [currentTheme]);
  return <div>
     {contextHolder}
    {yamlData ?
      <AddYaml
        isShowBtn={false}
        ifEditCode={false}
        parentYaml={yamlData}
      /> : '暂无数据'}
  </div>;
}