CC = cl
CFLAGS = /std:c++17 /EHsc /O2 /I include /DMEHFIL_EXPORTS

LINKER = link
LFLAGS = /DLL /IMPLIB:build\libmehfil.lib

SRCDIR = src
BUILDDIR = build

TARGET = $(BUILDDIR)\libmehfil.dll

SOURCES = $(SRCDIR)\algorithms.cpp \
          $(SRCDIR)\data_structures.cpp \
          $(SRCDIR)\file_handling.cpp \
          $(SRCDIR)\mehfil_core.cpp \
          $(SRCDIR)\utils.cpp

OBJECTS = $(SOURCES:.cpp=.obj)

all: $(TARGET)

$(TARGET): $(OBJECTS)
	@if not exist $(BUILDDIR) mkdir $(BUILDDIR)
	$(LINKER) $(LFLAGS) /OUT:$(TARGET) $(OBJECTS)

.cpp.obj:
	$(CC) $(CFLAGS) /c $< /Fo$@

clean:
	del /Q $(SRCDIR)\*.obj 2>nul
	del /Q $(BUILDDIR)\*.dll 2>nul
	del /Q $(BUILDDIR)\*.lib 2>nul
	rmdir /S /Q $(BUILDDIR) 2>nul
