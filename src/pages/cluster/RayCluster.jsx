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
import '../../styles/rayCluster.less';
import AddYamlModal from '@/components/AddYamlModal';
export default function RayCluster() {
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const getChildYaml = (data) => {
    console.log(data);
  };
  const oncancel = () => {

  };
  useEffect(() => {

  }, [currentTheme]);
  return <div className="child_content">
    <BreadCrumbCom className="create_bread" items={[
      { title: 'Ray', path: `/RayCluster` },
      { title: 'RayCluster', path: `/` },
    ]} />
    <div className="overview_content">
      <AddYamlModal
        open={true}
        parentYaml={''}
        getYaml={getChildYaml}
        cancelFn={oncancel}
      />
    </div>
  </div>;
}