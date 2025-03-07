/* Copyright (c) 2024 Huawei Technologies Co., Ltd.
openFuyao is licensed under Mulan PSL v2.
You can use this software according to the terms and conditions of the Mulan PSL v2.
You may obtain a copy of Mulan PSL v2 at:
         http://license.coscl.org.cn/MulanPSL2
THIS SOFTWARE IS PROVIDED ON AN 'AS IS' BASIS, WITHOUT WARRANTIES OF ANY KIND,
EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
See the Mulan PSL v2 for more details. */
export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_CURRENT_PAGE = 1;
export const ResponseCode = {
  OK: 200,
  Created: 201,
  Accepted: 202,
  NoContent: 204,
  BadRequest: 400,
  UnAuthorized: 401,
  Forbidden: 403,
  NotFound: 404,
  Conflict: 409,
  InternalServerError: 500,
  BadGateway: 502,
  GatewayTimeout: 504,
};

// 容器平台路由前缀
export const containerRouterPrefix = 'ray';
export const containerStylePrefix = 'ray-website'; // 样式前缀
export const timePeriodOptions = [
  {
    label: '近10分钟',
    value: '10m',
  },
  {
    label: '近30分钟',
    value: '30m',
  },
  {
    label: '近1小时',
    value: '1h',
  },
  {
    label: '近3小时',
    value: '3h',
  },
  {
    label: '近6小时',
    value: '6h',
  },
  {
    label: '近1天',
    value: '1d',
  },
  {
    label: '近3天',
    value: '3d',
  },
  {
    label: '近7天',
    value: '7d',
  },
  {
    label: '近14天',
    value: '14d',
  },
];
export const filterClusterStatusList = [
  {
    text: '未知',
    value: '未知',
  },
  {
    text: '运行中',
    value: '运行中',
  },
  {
    text: '未运行',
    value: '未运行',
  },
  {
    text: '失败',
    value: '失败',
  },
  {
    text: '不健康',
    value: '不健康',
  },
]
export const filterServiceStatusList = [
  {
    text: '未知',
    value: '未知',
  },
  {
    text: '运行中',
    value: '运行中',
  },
  {
    text: '未运行',
    value: '未运行',
  },
  {
    text: '重启中',
    value: '重启中',
  },
  {
    text: '失败',
    value: '失败',
  },
  {
    text: '服务部署中',
    value: '服务部署中',
  },
]
export const filterJobStatusList = [
  {
    text: '未知',
    value: '未知',
  },
  {
    text: '初始化',
    value: '初始化',
  },
  {
    text: '运行中',
    value: '运行中',
  },
  {
    text: '未运行',
    value: '未运行',
  },
  {
    text: '暂停中',
    value: '暂停中',
  },
  {
    text: '重试中',
    value: '重试中',
  },
  {
    text: '失败',
    value: '失败',
  },
  {
    text: '完成',
    value: '完成',
  },
]
// nputype
export const npuTypeOption = [
  {
    label: 'huawei.com/Ascend910',
    value: 'huawei.com/Ascend910',
  },
  {
    label: 'huawei.com/Ascend310',
    value: 'huawei.com/Ascend310',
  },
  {
    label: 'huawei.com/Ascend310P',
    value: 'huawei.com/Ascend310P',
  },
]

export const addFormDefault = {
  apiVersion: "ray.io/v1",
  kind: "RayCluster",
  metadata: {
    name: "",
    namespace: "vcjob",
    labels: {
      "raycluster-createby": "openfuyao.com"
    }
  },
  spec: {
    rayVersion: "",
    autoscalerOptions: {
      idleTimeoutSeconds: 120,
      imagePullPolicy: "IfNotPresent",
      resources: {
        limits: {
          cpu: "500m",
          memory: "512Mi"
        },
        requests: {
          cpu: "500m",
          memory: "512Mi"
        }
      },
      securityContext: {},
      upscalingMode: "Default"
    },
    enableInTreeAutoscaling: true,
    headGroupSpec: {
      rayStartParams: {
        "dashboard-host": "0.0.0.0",
        "dashboard-port": "8265",
        "num-cpus": "0",
        resources: {}
      },
      serviceType: "NodePort",
      template: {
        spec: {
          containers: [
            {
              image: "",
              lifecycle: {
                preStop: {
                  exec: {
                    command: [
                      "/bin/sh",
                      "-c",
                      "ray stop"
                    ]
                  }
                }
              },
              name: "",
              ports: [
                {
                  "containerPort": 6379,
                  "name": "gcs",
                  "protocol": "TCP"
                },
                {
                  "containerPort": 8265,
                  "name": "dashboard",
                  "protocol": "TCP"
                },
                {
                  "containerPort": 10001,
                  "name": "client",
                  "protocol": "TCP"
                }
              ],
              resources: {
                limits: {
                  cpu: '',
                  memory: '',
                },
                requests: {
                  cpu: 1,
                  memory: '',
                }
              },
              env: [],
              volumeMounts: [
                {
                  mountPath: '/tmp-ms',
                  name: 'host-pvc-vol',
                }
              ]
            }
          ],
          volumes: [
            {
              name: 'host-pvc-vol',
              persistentVolumeClaim: {
                claimName: 'host-512m-pvc'
              }
            }
          ]
        }
      }
    },
    workerGroupSpecs: []
  }
}

export const addFormWorkGroupData = {
  groupName: "small-group",
  maxReplicas: 0,
  minReplicas: 0,
  rayStartParams: {},
  numOfHosts: 1,
  replicas: 0,
  scaleStrategy: {},
  template: {
    spec: {
      containers: [
        {
          image: "",
          lifecycle: {
            preStop: {
              exec: {
                command: [
                  "/bin/sh",
                  "-c",
                  "ray stop"
                ]
              }
            }
          },
          resources: {
            limits: {
              cpu: "",
              memory: "",
            },
            requests: {
              cpu: "",
              memory: "",
            }
          }
        }
      ]
    }
  }
};

export const serviceAddFormDefault = {
  apiVersion: "ray.io/v1",
  kind: "RayService",
  metadata: {
    name: "rayservice-2",
  },
  spec: {
    serveConfigV2: null,
    rayClusterConfig: {
      rayVersion: "",
      headGroupSpec: {
        rayStartParams: {
          "num-cpus": "0",
        },
        template: {
          spec: {
            containers: [
              {
                name: "",
                image: "",
                resources: {
                  limits: {
                    cpu: "",
                    memory: "",
                  },
                  requests: {
                    cpu: "",
                    memory: "",
                  }
                },
                ports: [
                  {
                    containerPort: 6379,
                    name: "gcs-server",
                  },
                  {
                    containerPort: 8265,
                    name: "dashboard",
                  },
                  {
                    containerPort: 10001,
                    name: "client",
                  },
                  {
                    containerPort: 8000,
                    name: "serve",
                  }
                ]
              }
            ]
          }
        }
      },
      workerGroupSpecs: []
    }
  }
};

export const serviceAddFormWorkGroupData = {
  replicas: 1,
  minReplicas: '',
  maxReplicas: '',
  groupName: "small-group",
  rayStartParams: {},
  template: {
    spec: {
      containers: [
        {
          name: "",
          image: "",
          resources: {
            limits: {
              cpu: "",
              memory: ""
            },
            requests: {
              cpu: "",
              memory: ""
            }
          }
        }
      ]
    }
  }
};

export const jobAddFormDefault = {
  apiVersion: "ray.io/v1",
  kind: "RayJob",
  metadata: {
    name: ""
  },
  spec: {
    submissionMode: "",
    entrypoint: "",
    rayClusterSpec: {
      rayVersion: "",
      headGroupSpec: {
        rayStartParams: {},
        template: {
          spec: {
            containers: [
              {
                name: "",
                image: "",
                ports: [
                  {
                    "containerPort": 6379,
                    "name": "gcs-server"
                  },
                  {
                    "containerPort": 8265,
                    "name": "dashboard"
                  },
                  {
                    "containerPort": 10001,
                    "name": "client"
                  }
                ],
                resources: {
                  limits: {
                    cpu: ""
                  },
                  requests: {
                    cpu: ""
                  }
                }
              }
            ]
          }
        }
      },
      workerGroupSpecs: []
    }
  }
}

export const jobAddFormWorkGroupData = {
  replicas: 0,
  minReplicas: 0,
  maxReplicas: 0,
  groupName: "small-group",
  rayStartParams: {},
  template: {
    spec: {
      containers: [
        {
          name: "",
          image: "",
          resources: {
            limits: {
              cpu: ""
            },
            requests: {
              cpu: ""
            }
          }
        }
      ]
    }
  }
}

