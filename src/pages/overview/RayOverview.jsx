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
import { containerRouterPrefix, ResponseCode, timePeriodOptions } from '@/common/constants';
import { QuestionCircleOutlined } from '@ant-design/icons';
import { useHistory, Link } from 'inula-router';
import { Select, Tooltip } from 'antd';
import { useCallback, useEffect, useState } from 'openinula';
import useLocalStorage from '@/hooks/useLocalStorage';
import QuickStart from '@/components/QuickStart';
import '@/styles/rayOverview.less';
import OverviewEcharts from '@/components/OverviewEcharts';
import { StockOutlined } from '@ant-design/icons';
import rayclusters from '@/assets/images/rayclusters.png';
import raycluster from '@/assets/images/raycluster.png';
import rayjob from '@/assets/images/rayjob.png';
import rayservice from '@/assets/images/rayservice.png';
import { getOverviewNum } from '@/api/rayApi.js';
import { filterTimeValue, skipSendMainMsg } from '@/tools/utils';
import dayjs from 'dayjs';
export default function RayOverview() {
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const history = useHistory();
  const [isQuickstart, setIsQuickstart] = useState(false);
  const [overviewSeletor, setOverviewSeletor] = useState(
    [
      {
        img: rayclusters,
        num: 0,
        title: '活跃RayClusters',
        path: '/RayCluster',
      },
      {
        img: rayservice,
        num: 0,
        title: '活跃RayService',
        path: '/RayServices',
      },
      {
        img: rayjob,
        num: 0,
        title: '活跃RayJobs',
        path: '/RayJob',
      },
      {
        img: raycluster,
        num: 0,
        title: '活跃Ray集群',
        path: '',
      },
    ]
  );
  const [startTime, setStartTime] = useState(dayjs().subtract(10, 'minute'));
  const [endTime, setEndTime] = useState(dayjs());
  const getOverviewData = async () => {
    try {
      const res = await getOverviewNum();
      if (res.data.code === ResponseCode.OK) {
        setOverviewSeletor([
          {
            key: 'RayCluster',
            img: rayclusters,
            num: res.data.data.rayclusters,
            title: '活跃RayClusters',
            path: '/RayCluster',
          },
          {
            key: 'RayService',
            img: rayservice,
            num: res.data.data.rayservices,
            title: '活跃RayService',
            path: '/RayService',
          },
          {
            key: 'RayJob',
            img: rayjob,
            num: res.data.data.rayjobs,
            title: '活跃RayJobs',
            path: '/RayJob',
          },
          {
            img: raycluster,
            num: res.data.data.total,
            title: '活跃Ray集群',
            path: '',
          },
        ])
      } else {
        let msg = '';
        msg = res.data.data ? `${res.data.msg}:${res.data.data}` : res.data.msg;
        messageApi.error(`获取概览数据失败,${msg}`);
      }
    } catch (error) {
      let msg = '';
      msg = error.response.data.data ? `${error.response.data.msg}: ${error.response.data.data}` : error.response.data.msg;
      messageApi.error(`获取概览数据失败,${msg}`);
    }
  };
  const handleChangeTime = (e) => {
    setStartTime(filterTimeValue(e)[0]);
    setEndTime(filterTimeValue(e)[1]);
  };

  const handleSkip = (event, record) => {
    if (record.path) {
      skipSendMainMsg(event, record.key, record.path, history);
    }
  };
  useEffect(() => {
    getOverviewData();
  }, []);
  useEffect(() => {
  }, [currentTheme]);
  return <div className="child_content">
    <BreadCrumbCom className="create_bread" items={[
      { title: 'openFuyao Ray', disabled: true },
      { title: '概览', path: `/` },
    ]} />
    <div className="overview_content">
      <div className="overview_top">
        <p className='overview_top_begin' onClick={() => setIsQuickstart(true)}>快速开始</p>
        <p className="overview_top_title">欢迎使用openFuyao Ray管理您的Ray集群与作业</p>
        <div className="overview_top_seletor">
          {
            overviewSeletor.map(item => {
              return (
                <div className="overview_top_oneseletor" onClick={e => handleSkip(e, item)}>
                  <img src={item.img} className='overview_top_oneseletor_img' alt="" />
                  <div>
                    <p className='overview_top_oneseletor_num'>{item.num}</p>
                    <p className='overview_top_oneseletor_title'>{item.title}</p>
                  </div>
                </div>
              )
            })
          }
        </div>
      </div>
      <div className="overview_echarts">
        <div className="overview_echarts_top">
          <p className="overview_echarts_top_title">集群监控</p>
          <div>
            <Select options={timePeriodOptions} onChange={handleChangeTime} defaultValue={'近十分钟'} style={{ minWidth: '144px', marginRight: '16px' }} />
            <a className="overview_echarts_top_link" href={`/rest/ray/grafana`} target='_blank' >View in Grafana</a>
          </div>

        </div>
        <div className='overview_echart2'>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>托管CPU</p>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=45&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>CPU使用率</p>
              <Tooltip placement="topLeft" title={'"CPU使用率"表示当前使用CPU占托管CPU的比率，而非整个服务器CPU的比率。'}>
                <QuestionCircleOutlined className="overview_tootip" />
              </Tooltip>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=2&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
        </div>
        <div className='overview_echart2'>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>托管内存</p>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=46&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>内存使用率</p>
              <Tooltip placement="topLeft" title={'"内存使用率"表示当前使用内存占托管内存的比率，而非整个服务器内存的比率。'}>
                <QuestionCircleOutlined className="overview_tootip" />
              </Tooltip>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=4&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
        </div>
        <div className='overview_echart2 overview_echart3'>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>托管GPU</p>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=47&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>GPU使用率</p>
              <Tooltip placement="topLeft" title={'"GPU使用率"表示当前使用GPU占托管GPU的比率，而非整个服务器GPU的比率。'}>
                <QuestionCircleOutlined className="overview_tootip" />
              </Tooltip>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=8&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>GRAM使用率</p>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=18&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
        </div>
        <div className='overview_echart2 overview_echart3'>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>托管NPU</p>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=48&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>NPU使用率</p>
              <Tooltip placement="topLeft" title={'"NPU使用率"表示当前使用NPU占托管NPU的比率，而非整个服务器NPU的比率。'}>
                <QuestionCircleOutlined className="overview_tootip" />
              </Tooltip>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=49&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>HBM使用率</p>
            </div>
            <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=52&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
        </div>
      </div>
      <QuickStart isQuickOpen={isQuickstart} onCancelQuick={() => setIsQuickstart(false)} />
    </div>
  </div>;
}