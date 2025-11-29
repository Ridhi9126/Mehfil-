{
  "targets": [
    {
      "target_name": "mehfil_addon",
      "sources": [
        "binding.cpp",
        "../src/data_structures.cpp",
        "../src/mehfil_core.cpp",
        "../src/file_handling.cpp",
        "../src/algorithms.cpp",
        "../src/utils.cpp"
      ],
      "include_dirs": [
        "C:/Users/acer/AppData/Local/node-gyp/Cache/18.20.8/include/node",
        "C:/Users/acer/Desktop/MEHFIL/cpp-backend/native/node_modules/node-addon-api",
        "<!(node -p \"require('node-addon-api').include\")",
        "../include"
      ],
      "defines": [ "NAPI_DISABLE_CPP_EXCEPTIONS=0" ]
    }
  ]
}
