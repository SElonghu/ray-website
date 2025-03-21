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

export const clusterSample = `
apiVersion: ray.io/v1
kind: RayCluster
metadata:
  name: raycluster-sample-1
  namespace: vcjob
spec:
  rayVersion: '2.9.0'
  enableInTreeAutoscaling: true
  autoscalerOptions:
    upscalingMode: Default
    idleTimeoutSeconds: 120
    imagePullPolicy: IfNotPresent
    securityContext: {}
    env: []
    envFrom: []
    resources:
      limits:
        cpu: "500m"
        memory: "512Mi"
      requests:
        cpu: "500m"
        memory: "512Mi"
  headGroupSpec:
    serviceType: NodePort
    rayStartParams:
      num-cpus: "0"
      dashboard-host: '0.0.0.0'
      dashboard-port: '8265'
    template:
      spec:
        containers:
        - name: ''
          image: docker.io/rayproject/ray:2.41.0 
          ports:
          - containerPort: 6379
            name: gcs
          - containerPort: 8265
            name: dashboard
          - containerPort: 10001
            name: client
          lifecycle:
            preStop:
              exec:
                command: ["/bin/sh","-c","ray stop"]
          resources:
            requests:
              cpu: "300m"
              memory: "1000Mi"
            limits:
              cpu: "300m"
              memory: "1000Mi"
          volumeMounts:
            - mountPath: /tmp-ms
              name: host-pvc-vol
        volumes:
          - name: host-pvc-vol
            persistentVolumeClaim:
              claimName: host-512m-pvc
  workerGroupSpecs:
  - replicas: 0
    minReplicas: 0
    maxReplicas: 8
    groupName: small-group
    rayStartParams: {}
    template:
      spec:
        containers:
        - name: ray-worker
          image: docker.io/rayproject/ray:2.41.0
          lifecycle:
            preStop:
              exec:
                command: ["/bin/sh","-c","ray stop"]
          resources:
            limits:
              cpu: "4"
              memory: "4G"
            requests:
              cpu: "4"
              memory: "4G"

`

export const jobSample = `
apiVersion: ray.io/v1
kind: RayJob
metadata:
  name: rayjob-sample
spec:
  entrypoint: python13 -c "print('Hello Kubeary RayJob!', end=' ')"
  rayClusterSpec:
    rayVersion: '2.41.0' 
    headGroupSpec:
      rayStartParams: {}
      template:
        spec:
          containers:
            - name: ''
              image: docker.io/rayproject/ray:2.41.0
              ports:
                - containerPort: 6379
                  name: gcs-server
                - containerPort: 8265
                  name: dashboard
                - containerPort: 10001
                  name: client
              resources:
                limits:
                  cpu: "1"
                requests:
                  cpu: "200m"
    workerGroupSpecs:
      - replicas: 0
        minReplicas: 0
        maxReplicas: 5
        groupName: small-group
        rayStartParams: {}
        template:
          spec:
            containers:
              - name: ray-worker
                image: docker.io/rayproject/ray:2.41.0
                resources:
                  limits:
                    cpu: "1"
                  requests:
                    cpu: "200m"

`

export const serviceSample = `
apiVersion: ray.io/v1
kind: RayService
metadata:
  name: rayservice-sample
  namespace: vcjob
spec:
  serveConfigV2: |
    applications:
      - name: fruit_app
        import_path: fruit.deployment_graph
        route_prefix: /fruit
        runtime_env:
          working_dir: "https://github.com/ray-project/test_dag/archive/78b4a5da38796123d9f9ffff59bab2792a043e95.zip"
        deployments:
          - name: MangoStand
            num_replicas: 2
            max_replicas_per_node: 1
            user_config:
              price: 3
            ray_actor_options:
              num_cpus: 0.1
          - name: OrangeStand
            num_replicas: 1
            user_config:
              price: 2
            ray_actor_options:
              num_cpus: 0.1
          - name: PearStand
            num_replicas: 1
            user_config:
              price: 1
            ray_actor_options:
              num_cpus: 0.1
          - name: FruitMarket
            num_replicas: 1
            ray_actor_options:
              num_cpus: 0.1
      - name: math_app
        import_path: conditional_dag.serve_dag
        route_prefix: /calc
        runtime_env:
          working_dir: "https://github.com/ray-project/test_dag/archive/78b4a5da38796123d9f9ffff59bab2792a043e95.zip"
        deployments:
          - name: Adder
            num_replicas: 1
            user_config:
              increment: 3
            ray_actor_options:
              num_cpus: 0.1
          - name: Multiplier
            num_replicas: 1
            user_config:
              factor: 5
            ray_actor_options:
              num_cpus: 0.1
          - name: Router
            num_replicas: 1
  rayClusterConfig:
    rayVersion: '2.41.0'
    headGroupSpec:
      rayStartParams: {}
      template:
        spec:
          containers:
            - name: ''
              image: docker.io/rayproject/ray:2.41.0
              resources:
                limits:
                  cpu: 2
                  memory: 2Gi
                requests:
                  cpu: 2
                  memory: 2Gi
              ports:
                - containerPort: 6379
                  name: gcs-server
                - containerPort: 8265
                  name: dashboard
                - containerPort: 10001
                  name: client
                - containerPort: 8000
                  name: serve
    workerGroupSpecs:
      - replicas: 1
        minReplicas: 1
        maxReplicas: 5
        groupName: small-group
        rayStartParams: {}
        template:
          spec:
            containers:
              - name: ray-worker
                image: docker.io/rayproject/ray:2.41.0
                resources:
                  limits:
                    cpu: "1"
                    memory: "2Gi"
                  requests:
                    cpu: "500m"
                    memory: "2Gi"

`
// 普罗表达式
export const promethusExp = {
  cpu: ['sum(ray_resources{Name="CPU",SessionName=~".+",})'],
  nodeCpu: [
    'ray_node_cpu_utilization{instance=~".+", IsHeadNode="false", SessionName=~".+",} * ray_node_cpu_count{instance=~".+",SessionName=~".+",} / 100',
    'ray_node_cpu_utilization{instance=~".+", IsHeadNode="true", SessionName=~".+",} * ray_node_cpu_count{instance=~".+",SessionName=~".+",} / 100',
    'sum(ray_node_cpu_count{SessionName=~".+",})',
  ],
  manageMemory: ['sum(ray_resources{Name="memory",SessionName=~".+",})'],
  nodeMemory: [
    'ray_node_mem_used{instance=~".+", IsHeadNode="false", SessionName=~".+",}',
    'ray_node_mem_used{instance=~".+", IsHeadNode="true", SessionName=~".+",}',
    'sum(ray_node_mem_total{SessionName=~".+",})',
  ],
  manageGpu: [
    'sum(ray_resources{Name="CPU",SessionName=~".+",})',
  ],
  nodeGpu: [
    'ray_node_gpus_utilization{instance=~".+", IsHeadNode="false", SessionName=~".+",} / 100',
    'ray_node_gpus_utilization{instance=~".+", IsHeadNode="true", SessionName=~".+",} / 100',
    'sum(ray_node_gpus_available{SessionName=~".+",})',
  ],
  nodeGpuMemory: [
    'ray_node_gram_used{instance=~".+",SessionName=~".+",} * 1024 * 1024',
    '(sum(ray_node_gram_available{SessionName=~".+",}) + sum(ray_node_gram_used{SessionName=~".+",})) * 1024 * 1024',
  ],
  manageNpu: [
    'sum(ray_resources{Name="NPU",SessionName=~".+",})',
  ],
  nodeNpu: [
    'ray_node_npus_utilization{instance=~".+",SessionName=~".+",} / 100',
    'sum(ray_node_npus_available{SessionName=~".+",})',
    'sum(ray_node_npus_utilization{SessionName=~".+"} / 100)',
  ],
  nodeNpuMemory: [
    'ray_node_hbm_used{instance=~".+",SessionName=~".+",}',
    '(sum(ray_node_hbm_available{SessionName=~".+",}) + sum(ray_node_hbm_used{SessionName=~".+",}))',
    'sum(ray_node_hbm_used{SessionName=~".+",})',
  ]
};

export const chineseChartType = {
  cpu: '托管CPU',
  nodeCpu: 'CPU使用率',
  manageMemory: '托管内存',
  nodeMemory: '内存使用率',
  manageGpu: '托管GPU',
  nodeGpu: 'GPU使用率',
  nodeGpuMemory: 'GRAM使用率',
  manageNpu: '托管NPU',
  nodeNpu: 'NPU使用率',
  nodeNpuMemory: 'HBM使用率',
};

export const stepList = {
  '10m': '2s',
  '30m': '6s',
  '1h': '14s',
  '3h': '72s',
  '6h': '86s',
  '1d': '345s',
  '3d': '1035s',
  '7d': '2419s',
  '14d': '4838s',
}; // 基于prometheus 5min-1s

