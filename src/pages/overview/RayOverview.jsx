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
import { useHistory, Link } from 'inula-router';
import { Select } from 'antd';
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
import { filterTimeValue } from '@/tools/utils';
import dayjs from 'dayjs';
export default function RayOverview() {
  const grafanaUrl = process.env.GRAFANA_URL;
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  const resourceColor = ['#43CBB8', '#4B8BEA', '#F9A975', '#B4A2FF', '#EB96F5'];
  const history = useHistory();
  const [cpuData1, setCpuData1] = useState(['cccc', 'ddd']);
  const [isCpu1Legend, setIsCpu1Legend] = useState(false);
  const [isQuickstart, setIsQuickstart] = useState(false);
  const cpu1Option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    },
    grid: {
      left: '3%',
      top: '8%',
      right: '5%',
      bottom: '20%',
      containLabel: true,
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: 'Email',
        type: 'line',
        stack: 'Total',
        data: [120, 132, 101, 134, 90, 230, 210]
      },
      {
        name: 'Union Ads',
        type: 'line',
        stack: 'Total',
        data: [220, 182, 191, 234, 290, 330, 310]
      },
      {
        name: 'Video Ads',
        type: 'line',
        stack: 'Total',
        data: [150, 232, 201, 154, 190, 330, 410]
      },
      {
        name: 'Direct',
        type: 'line',
        stack: 'Total',
        data: [320, 332, 301, 334, 390, 330, 320]
      },
      {
        name: 'Search Engine',
        type: 'line',
        stack: 'Total',
        data: [820, 932, 901, 934, 1290, 1330, 1320]
      }
    ]
  };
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
        path: '/RayService',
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
  const [startTime, setStartTime] = useState(dayjs());
  const [endTime, setEndTime] = useState(dayjs().add(10, 'minute'));
  const getOverviewData = async () => {
    try {
      const res = await getOverviewNum();
      if (res.data.code === ResponseCode.OK) {
        setOverviewSeletor([
          {
            img: rayclusters,
            num: res.data.data.rayclusters,
            title: '活跃RayClusters',
            path: '/RayCluster',
          },
          {
            img: rayservice,
            num: res.data.data.rayservices,
            title: '活跃RayService',
            path: '/RayService',
          },
          {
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
  useEffect(() => {
    getOverviewData();
  }, []);
  useEffect(() => {
  }, [currentTheme]);
  return <div className="child_content">
    <BreadCrumbCom className="create_bread" items={[
      { title: 'openFuyao Ray', path: `/RayOverview` },
      { title: '概览', path: `/` },
    ]} />
    <div className="overview_content">
      <div className="overview_top">
        <p className='overview_top_begin' onClick={() => setIsQuickstart(true)}>快速开始</p>
        <p className="overview_top_title">欢迎使用openFuyao-Ray管理您的Ray集群与作业</p>
        <div className="overview_top_seletor">
          {
            overviewSeletor.map(item => {
              return (
                <div className="overview_top_oneseletor" onClick={() => history.push(item.path)}>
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
            <a className="overview_echarts_top_link" href="" target='_blank' >View in Grafana</a>
          </div>

        </div>
        <div className='overview_echart2'>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>托管CPU</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=45&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>CPU使用率</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=2&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
        </div>
        <div className='overview_echart2'>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>托管内存</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=46&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>内存使用率</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=4&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
        </div>
        <div className='overview_echart2 overview_echart3'>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>托管GPU</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=47&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>GPU使用率</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=8&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>GRAM使用率</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=18&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
        </div>
        <div className='overview_echart2 overview_echart3'>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>托管NPU</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=48&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>NPU使用率</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=49&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
          <div className='overview_echart2_one'>
            <div className='overview_echart2_one_top'>
              <p>HBM使用率</p>
            </div>
            <iframe src={`${grafanaUrl}/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=52&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe>
          </div>
        </div>
      </div>
      <QuickStart isQuickOpen={isQuickstart} onCancelQuick={() => setIsQuickstart(false)} />
    </div>
  </div>;
}