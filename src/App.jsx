/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
import routers from './routers/routers';
import { BrowserRouter, Switch, Route, Redirect } from 'inula-router';
import extensionConfig from './extension';
import NavBar from './components/NavBar';
import useLocalStorage from '@/hooks/useLocalStorage';
import { ConfigProvider, theme } from 'antd';
import { containerStylePrefix } from '@/common/constants';
import '@/styles/dark.less';

export default function App() {
  const [currentTheme, setCurrentTheme] = useLocalStorage('theme', 'light');
  return (
    <>
      <div className="content">
        <ConfigProvider prefixCls={containerStylePrefix} theme={{ algorithm: currentTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm }}>
          <BrowserRouter basename={`${window.__OPENFUYAO__ ? extensionConfig.menu.entrypoint : ''}/ray`} >
            <div className={`container_platform_box ${currentTheme === 'light' ? '' : 'dark_box'}`}>
              {!window.__OPENFUYAO__ && <NavBar />}
              <Switch>
                {
                  routers.map(item => (
                    <Route path={item.path} component={item.component} exact />
                  ))
                }
                <Redirect to='/RayOverview' />
              </Switch>
            </div>
          </BrowserRouter>
        </ConfigProvider>
      </div>
    </>
  );
}
