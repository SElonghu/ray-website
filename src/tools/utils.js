/**
 *  Copyright (c) 2024 Huawei Technologies Co., Ltd.
 *  openFuyao is licensed under Mulan PSL v2.
 *  You can use this software according to the terms and conditions of the Mulan PSL v2.
 *  You may obtain a copy of Mulan PSL v2 at:
  
 *       http://license.coscl.org.cn/MulanPSL2
  
 *   THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 *   EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 *   MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 *   See the Mulan PSL v2 for more details.
 */
import jsYaml from 'js-yaml';
import dayjs from 'dayjs';
import { containerRouterPrefix } from '@/common/constants';

// 去重过滤value
export function filterRepeatVolume(arr) {
  const newArr = arr.filter((item, index, self) => {
    return self.findIndex(obj => obj.value === item.value && obj.name === item.name) === index;
  });
  return newArr;
}

export function sorterFirstAlphabet(a = '--', b = '--') {
  if (typeof (a) === 'number' && typeof (b) === 'number') {
    return a - b;
  }
  return (a.toString()).localeCompare(b.toString());
}

/**
 * 导出
 * name 导出名称
 * data 数据
 */
export function exportYamlOutPut(name, data) {
  const link = document.createElement('a');
  link.setAttribute('href', `data:text/txt;charset=utf-8,${encodeURIComponent(data)}`);
  link.setAttribute('download', `${name}.yaml`);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportYamlOutPutLog(name, data) {
  const link = document.createElement('a');
  link.setAttribute('href', `data:text/txt;charset=utf-8,${encodeURIComponent(data)}`);
  link.setAttribute('download', `${name}.log`);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function jsonToYaml(text) {
  let yaml = '';
  try {
    let jsonObj = JSON.parse(text);
    yaml = jsYaml.dump(jsonObj);
  } catch (error) {
    const str = `json转yaml失败,详细信息为:${e}`;
  }
  return yaml;
}

export function yamlTojson(text) {
  return JSON.parse(JSON.stringify(jsYaml.load(text)));
}

export function filterClusterStatusValue(data) {
  let background = '';
  switch (data) {
    case '未知':
      background = '#89939b';
      break;
    case '运行中':
      background = '#09aa71';
      break;
    case '未运行':
      background = '#fcd72e';
      break;
    case '失败':
      background = '#e7434a';
      break;
    case '不健康':
      background = '#f4840c';
      break;
    default: { }
  }
  return background;
}
export function filterServiceStatusValue(data) {
  let background = '';
  switch (data) {
    case '未知':
      background = '#89939b';
      break;
    case '运行中':
      background = '#09aa71';
      break;
    case '未运行':
      background = '#fcd72e';
      break;
    case '失败':
      background = '#e7434a';
      break;
    case '重启中':
      background = '#346ac4';
      break;
    case '服务部署中':
      background = '#715afb';
      break;
    default: { }
  }
  return background;
}
export function filterJobStatusValue(data) {
  let background = '';
  switch (data) {
    case '未知':
      background = '#89939b';
      break;
    case '运行中':
      background = '#09aa71';
      break;
    case '未运行':
      background = '#fcd72e';
      break;
    case '失败':
      background = '#e7434a';
      break;
    case '完成':
      background = '#87c859';
      break;
    case '初始化':
      background = '#77aef7';
      break;
    case '重试中':
      background = '#346ac4';
      break;
    case '暂停中':
      background = '#cccccc';
      break;
    default: { }
  }
  return background;
}

export function workHeadConfigTh(data) {
  let th = '';
  switch (data) {
    case 'nodeConfigName':
      th = '节点配置名称';
      break;
    case 'npu':
      th = 'NPU';
      break;
    case 'cpu':
      th = 'CPU';
      break;
    case 'memory':
      th = '内存';
      break;
    case 'maxCopy':
      th = '最大副本数';
      break;
    case 'minCopy':
      th = '最小副本数';
      break;
    default: { }
  }
  return th;
}

export function filterTimeValue(data) {
  let timeArr = [dayjs(), dayjs()];
  switch (data) {
    case '10m':
      timeArr[0] = timeArr[0].subtract(10, 'm');
      break;
    case '30m':
      timeArr[0] = timeArr[0].subtract(30, 'm');
      break;
    case '1h':
      timeArr[0] = timeArr[0].subtract(1, 'h');
      break;
    case '3h':
      timeArr[0] = timeArr[0].subtract(3, 'h');
      break;
    case '6h':
      timeArr[0] = timeArr[0].subtract(6, 'h');
      break;
    case '1d':
      timeArr[0] = timeArr[0].subtract(1, 'd');
      break;
    case '3d':
      timeArr[0] = timeArr[0].subtract(3, 'd');
      break;
    case '7d':
      timeArr[0] = timeArr[0].subtract(7, 'd');
      break;
    case '14d':
      timeArr[0] = timeArr[0].subtract(14, 'd');
      break;
    default: { }
  }
  return timeArr;
}

/**
 * 跳转加发送信息
 */
export function skipSendMainMsg(event, key, url, history) {
  event ? event.preventDefault() : '';
  window.parent.postMessage({ type: 'subToMainMsg', data: key, url: `/${containerRouterPrefix}${url}`, isInsertMainPrefix: true });
  window.__OPENFUYAO__ ? '' : history.push(url);
}