{
  "targets": [
    {
      "target_name": "mehfil_addon",
      "sources": [ "binding.cpp" ],
      "include_dirs": [
        "<!(node -p \"require('node-addon-api').include\")",
        "../include",
        "C:/Users/acer/AppData/Local/node-gyp/Cache/18.20.8/include/node"
      ],
      "libraries": [
        "../build/libmehfil.lib"
      ],
      "defines": [ "NAPI_CPP_EXCEPTIONS" ],
      "cflags_cc": [ "/std:c++17" ]
    }
  ]
}
