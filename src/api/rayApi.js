/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import { GET, POST, PUT, DELETE, PATCH } from '@/api/request';
import qs from 'query-string';

// 统一公共前缀
function commonApiPrefix() {
  const clusterStore = sessionStorage?.cluster;
  const clusterPrefix = clusterStore ? `/clusters/${clusterStore}` : '';
  let paramObj = {
    commonUrl: `${clusterPrefix}/rest/v1`,
  };
  return paramObj;
}
/**
 *  概览接口
 */
export function getOverviewNum() {
  const url = qs.stringifyUrl({
    url: `${commonApiPrefix().commonUrl}/overview/all`,
  });
  return GET(url);
}

/**
 *  cluster接口
 */
export function getClusterList() {
  const url = qs.stringifyUrl({
    url: `${commonApiPrefix().commonUrl}/raycluster/list`,
  });
  return POST(url);
}

// 删除cluster
export function deleteClusterList(namespace, name) {
  const url = qs.stringifyUrl({
    url: `${commonApiPrefix().commonUrl}/raycluster/delete/${namespace}/${name}`,
  });
  return DELETE(url);
}

// 获取cluster详情
export function getClusterDetail(namespace, name) {
  const url = qs.stringifyUrl({
    url: `${commonApiPrefix().commonUrl}/raycluster/get/${namespace}/${name}`,
  });
  return GET(url);
}