/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import Inula from 'openinula';
import RayOverviewPage from '../pages/overview/RayOverview';
import RayClusterPage from '../pages/cluster/RayCluster';
import RayServicePage from '../pages/service/RayService';
import RayJobPage from '../pages/job/RayJob';

const routers = [
  {
    path: '/RayOverview',
    component: RayOverviewPage,
  },
  {
    path: '/RayCluster',
    component: RayClusterPage,
  },
  {
    path: '/RayService',
    component: RayServicePage,
  },
  {
    path: '/RayJob',
    component: RayJobPage,
  },
];

export default routers;
