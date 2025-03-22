/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import { containerRouterPrefix, ResponseCode, timePeriodOptions, promethusExp, stepList, chineseChartType } from '@/common/constants';
import { QuestionCircleOutlined } from '@ant-design/icons';
import { Select, Tooltip, message } from 'antd';
import dayjs from 'dayjs';
import OverviewEcharts from '@/components/OverviewEcharts';
import { filterTimeValue, birthOptions, solveEchartsData, solveDataAreaNumPalette, birthEmptyDayTime } from '@/tools/utils';
import { getExpressQuery } from '@/api/rayApi';
import { useState, useEffect, useCallback } from 'openinula';
import DataDisplayList from '@/components/DataDisplayList';
import EmptyArea from '@/components/EmptyArea';

const colorList = solveDataAreaNumPalette(10000);
export default function RayCharts() {
  const [startTime, setStartTime] = useState(dayjs().subtract(10, 'minute').unix());
  const [endTime, setEndTime] = useState(dayjs().unix());
  const [stepValue, setStepValue] = useState('10m');
  const [messageApi, contextHolder] = message.useMessage();
  const [allOptions, setAllOptions] = useState(); // cpu实例
  const [legendData, setLegendData] = useState();
  const [emptyOptions, setEmptyOptions] = useState({});

  const handleChangeTime = (e) => {
    setStepValue(e);
    setStartTime(filterTimeValue(e)[0]);
    setEndTime(filterTimeValue(e)[1]);
  };


  const getOriginData = async (type, selectStep, step, start, end) => {
    const urls = promethusExp[type];
    try {
      let finallyData = [];
      const responses = await Promise.allSettled(
        urls.map(url => getExpressQuery(url, step, start, end))
      );
      responses.map(item => {
        if (item.value.status === ResponseCode.OK) {
          if (item.value.data.data.result.length) {
            item.value.data.data.result.map(dataItem => {
              finallyData.push(dataItem);
            });
          }
        }
      });
      const xData = birthEmptyDayTime(stepList[stepValue],start, end);
      const { series, legend } = solveEchartsData(type, finallyData, colorList);
      // 封装指标
      setLegendData(oldLegendData => {
        return { ...oldLegendData, [type]: legend };
      });
      setAllOptions(old => {
        return { ...old, [type]: birthOptions(selectStep, xData, series) }
      });
    } catch (error) {
      messageApi.error(`获取${chineseChartType[type]}指标失败！`);
    }
  };

  const getGrafanaData = useCallback(() => {
    const keys = Object.keys(promethusExp);
    keys.forEach(item => getOriginData(item, stepValue, stepList[stepValue], startTime, endTime));
  }, [stepValue, startTime, endTime]);

  useEffect(() => {
    //todo
    getGrafanaData();
  }, [getGrafanaData]);


  useEffect(() => {
    let xData = birthEmptyDayTime(stepList[stepValue], startTime, endTime);
    setEmptyOptions(birthOptions(stepValue, xData, [], { min: 0, max: 500, interval: 100 }));
  }, [stepValue, startTime, endTime]);

  return <div className="overview_echarts">
    {contextHolder}
    <div className="overview_echarts_top">
      <p className="overview_echarts_top_title">集群监控</p>
      <div>
        <Select options={timePeriodOptions} onChange={handleChangeTime} value={stepValue} style={{ minWidth: '144px', marginRight: '16px' }} />
        <a className="overview_echarts_top_link" href={`/rest/ray/grafana`} target='_blank' >View in Grafana</a>
      </div>

    </div>
    <div className='overview_echart2'>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <p>托管CPU</p>
          <DataDisplayList data={legendData?.cpu} />
        </div>
        {(allOptions && allOptions.cpu && allOptions.cpu.series.length) ? <OverviewEcharts overOption={allOptions?.cpu} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=45&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <div className='overview_echart2_one_top_sub'>
            <p>CPU使用率</p>
            <Tooltip placement="topLeft" title={'"CPU使用率"表示当前使用CPU占托管CPU的比率，而非整个服务器CPU的比率。'}>
              <QuestionCircleOutlined className="overview_tootip" />
            </Tooltip>
          </div>
          <DataDisplayList data={legendData?.nodeCpu} />
        </div>
        {allOptions && allOptions.nodeCpu && allOptions.nodeCpu.series.length ? <OverviewEcharts overOption={allOptions?.nodeCpu} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=2&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
    </div>
    <div className='overview_echart2'>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <p>托管内存</p>
          <DataDisplayList data={legendData?.manageMemory} />
        </div>
        {allOptions && allOptions.manageMemory && allOptions.manageMemory.series.length ? <OverviewEcharts overOption={allOptions?.manageMemory} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=46&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <div className='overview_echart2_one_top_sub'>
            <p>内存使用率</p>
            <Tooltip placement="topLeft" title={'"内存使用率"表示当前使用内存占托管内存的比率，而非整个服务器内存的比率。'}>
              <QuestionCircleOutlined className="overview_tootip" />
            </Tooltip>
          </div>
          <DataDisplayList data={legendData?.nodeMemory} />
        </div>
        {allOptions && allOptions.nodeMemory && allOptions.nodeMemory.series.length ? <OverviewEcharts overOption={allOptions?.nodeMemory} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=4&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
    </div>
    <div className='overview_echart2 overview_echart3'>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <p>托管GPU</p>
          <DataDisplayList data={legendData?.manageGpu} />
        </div>
        {allOptions && allOptions.manageGpu && allOptions.manageGpu.series.length ? <OverviewEcharts overOption={allOptions?.manageGpu} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=47&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <div className='overview_echart2_one_top_sub'>
            <p>GPU使用率</p>
            <Tooltip placement="topLeft" title={'"GPU使用率"表示当前使用GPU占托管GPU的比率，而非整个服务器GPU的比率。'}>
              <QuestionCircleOutlined className="overview_tootip" />
            </Tooltip>
          </div>
          <DataDisplayList data={legendData?.nodeGpu} />
        </div>
        {allOptions && allOptions.nodeGpu && allOptions.nodeGpu.series.length ? <OverviewEcharts overOption={allOptions?.nodeGpu} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=8&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <p>GRAM使用率</p>
          <DataDisplayList data={legendData?.nodeGpuMemory} />
        </div>
        {allOptions && allOptions.nodeGpuMemory && allOptions.nodeGpuMemory.series.length ? <OverviewEcharts overOption={allOptions?.nodeGpuMemory} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=18&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
    </div>
    <div className='overview_echart2 overview_echart3'>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <p>托管NPU</p>
          <DataDisplayList data={legendData?.manageNpu} />
        </div>
        {allOptions && allOptions.manageNpu && allOptions.manageNpu.series.length ? <OverviewEcharts overOption={allOptions?.manageNpu} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=48&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <div className='overview_echart2_one_top_sub'>
            <p>NPU使用率</p>
            <Tooltip placement="topLeft" title={'"NPU使用率"表示当前使用NPU占托管NPU的比率，而非整个服务器NPU的比率。'}>
              <QuestionCircleOutlined className="overview_tootip" />
            </Tooltip>
          </div>
          <DataDisplayList data={legendData?.nodeNpu} />
        </div>
        {allOptions && allOptions.nodeNpu && allOptions.nodeNpu.series.length ? <OverviewEcharts overOption={allOptions?.nodeNpu} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=49&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
      <div className='overview_echart2_one'>
        <div className='overview_echart2_one_top'>
          <p>HBM使用率</p>
          <DataDisplayList data={legendData?.nodeNpuMemory} />
        </div>
        {allOptions && allOptions.nodeNpuMemory && allOptions.nodeNpuMemory.series.length ? <OverviewEcharts overOption={allOptions?.nodeNpuMemory} /> : <EmptyArea options={emptyOptions} />}
        {/* <iframe src={`/rest/ray/grafana/d-solo/rayDefaultDashboard1/default-dashboard?orgId=1&from=${startTime}&to=${endTime}&timezone=browser&var-datasource=PBFA97CFB590B2093&var-SessionName=$__all&var-Instance=$__all&panelId=52&__feature.dashboardSceneSolo&theme=light`} width="100%" height="314" frameborder="0"></iframe> */}
      </div>
    </div>
  </div>
}