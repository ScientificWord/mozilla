README
	December 2, 2026

This repository contains the source code for Scientific Word, a product of MacKichan Software released as open source in July 2021. It is the only MacKichan Software product that does not contain proprietary libraries owned by other companies.

The project has been dormant for some time, in part because it is not easy to build. The program is built on top of Mozilla code, in part as a XULRunner app, even though XULRunner was introduced after Scientific Word was well under way. Consequently, the tools used in building it seem a bit old-fashioned today. This document addresses these issues, in part, by providing detailed instructions on how to build Scientific Word on Windows. These instructions assume that you have checked out the source code from GitHub on or after December 2, 2026.
# Building Scientific Word on Windows
## The hardware and software used
This document describes the process of building Scientific Word on Windows 11 26H2 running under VMware Fusion 13 on an *Intel-based* iMac Pro from 2017. Although Scientific Word runs well on Windows 11 ARM, the **build process** currently requires an x86 architecture and VMware Fusion currently does not support an x86 version of Windows running on an Apple Silicon Mac. This constraint can probably be overcome (see below). The VM was running with 6 cores and 24 GB of memory -- this is certainly overkill.

## 1 Download and install Visual Studio Professional 2008
Other versions of Visual Studio may work, but almost certainly you will need to modify the configuration files (``configure.in`` and ``configure`` in the ``mozilla`` directory) to accommodate changes over time in what the C++ compilers expect. The Professional version is needed, currently, because some of the files in the repository refer to Microsoft's MFC headers. Possibly this code can be modified so that the Express (free) version will suffice[^1]. Here is a link to [a Visual Studio Professional 2008 90-day trial ISO](https://download.microsoft.com/download/8/1/d/81d3f35e-fa03-485b-953b-ff952e402520/VS2008ProEdition90dayTrialENUX1435622.iso).  Once you have mounted the ISO file in the VM, run "\Setup\setup.exe" in the ISO's contents. Ignore any messages about SQL Server that say "This app may not run correctly." We do not need SQL Server.
## 2 Install MikTeX from [https://miktex.org](https://miktex.org/howto/install-miktex)
The installation defaults are fine, but I suggest that you choose the response "Always" when asked about installing new packages on the fly. *Scientific Word* will call on MikTeX to compile TeX files through calling a batch file, and in some circumstances it may need to install a new package when you, the author, might not see the request if you choose "Ask me first" as the response.
## 3 Create a new folder to hold the source code

My choice was ~/Repositories/SWBuild. In these notes I will call it the Base Directory and write $BASE_DIR to indicate it in a path.

## 4 Download the Scientific Word source code from GitHub
Install Git on Windows if you don’t already have it. Use Git to clone the repository https://github.com/ScientificWord/mozilla to the base folder you just created in step 3. In the folder ``$BASE_DIR/mozilla/mozilla-build``, there are tools needed to build Mozilla. Copy the entire ``mozilla-build`` folder with its contents to ``C:\mozilla-build``. 

## 5 Set up the Mozilla build environment
 Once these are in place, start a command prompt and execute the following:
``C:\mozilla-build\start-msvc9.bat``.

You are now in an MSYS environment which gives you access to the subset of Linux tools required to build Mozilla and Scientific Word. While in this environment, paths have a different syntax. What was ``C:\mozilla-build\start-msvc9.bat`` is now ``/c/mozilla-build/start-msvc9.bat``.  The terminal window is named *MINGW32*. The rest of the build will use this window. 

## 6 Set up the environment further
There is a batch file that sets up the environment further. Make sure that your current directory is your base folder from step 3. In the MINGW32 command window, type

``source $BASE_DIR/mozilla/princetools/windows/setup debug SW ~/Apps``

where ``debug`` could also be ``release``, and ``~/Apps`` can be replaced by any other directory where you want the final build to reside.  It is important that your current directory be the base folder since the batch file sets up several environment variables for paths, and it uses the current directory to determine the base folder.  The ``source`` part of the command is critical, so the setup script is setting up the environment for you, which requires it to be run with ``source``.
The scripts in ``mozilla/princetools/windows/`` really should not be in the repository, since you may on occasion revert the repository to an earlier version and build that, but that would also revert the scripts, which you don't want. I suggest you copy the scripts from ``mozilla/princetools/windows/`` to a folder outside the repository. Adding that destination folder to your path will speed up the build process.

## 7 Compile and link the source code
After this ``setup`` script executes, you may be in the base folder or its ``mozilla`` subfolder. If you are not in the ``mozilla`` subfolder, set it as your current directory.

In the MINGW32 command window, in the $BASE_DIR/mozilla directory, type 
``make -f client.mk build`` or, if you think you will need to study the output of the build, type
``make -f client.mk build 2>&1 | tee build.log``.
You now have time to make yourself some coffee or to check your email. It will take a while, or longer, for the build to complete. After it is done, check the output on the screen to see if it was successful. If it wasn't there will be a cascade of error messages.

Assuming the ``make`` was successful, the state at this point of the build is:
- There is a new sibling folder of the *mozilla* folder in the base folder named either '*debug*' or '*release*' depending on your choice in step 6. There should be an executable file ``$BASE_DIR/debug/xulrunner/dist/bin/xulrunner.exe``. 
- There is also a folder ``$BASE_DIR/debug/prince/`` with lots of content.
It is possible to run ``xulrunner.exe`` with parameters specifying various files in these directories to run Scientific Word, but it is much better for the user to create a single executable sw.exe.

## 8 Assemble the Scientific Word executable
In the MINGW32 command window, type
``$BASE_DIR/mozilla/princetools/windows/install``
If you set up your path as suggested in section 6, 
``install`` will suffice.

This will create a subfolder tree of the destination folder (~/Apps or another folder you passed to the ``setup`` script) named ``debug/SW`` or ``release/SW`` that contains the executable ``sw.exe``. You can now execute it via the command line or by double-clicking on the executable file. If you are running the debug version, you probably will want to execute it via the command line after executing the ``export XPCOM_DEBUG_BREAK=warn`` command. This will spare you a very large number of popup messages about assertions.
Thus, type, for example,
``export XPCOM_DEBUG_BREAK=warn``
``~/Apps/debug/SW/sw.exe``

# The next day -- building Scientific Word after the initial setup.
When you turn on your computer tomorrow, start the build process with step 5 above. In the Windows Command Prompt, type   
👉	``C:\mozilla-build\start-msvc9.bat`` 
and proceed as before.

From a command prompt, type
👉	``C:\mozilla-build\start-msvc9.bat``
👉	In the MINGW32 command window, set the current directory to the base folder, which we have been calling ``$BASE_DIR``.
Type
👉	``source mozilla/princetools/windows/setup debug SW ~/Apps`` 
replacing 'debug' and the directory path with your choices. You may want to run 
👉	``mozilla/princetools/windows/showenv`` 
to verify that the options are set the way you want them. 

You may want to ``cd mozilla`` at this point.
Type (assuming the current directory is now ``$BASE_DIR/mozilla``)
👉	``make -f client.mk build``
When the build has completed, type (assuming the current directory is ``mozilla``)
👉	``princetools/windows/install``

After a short while, the executable should be at ``debug/SW/sw.exe`` in the directory you gave to the setup script above. If you set up the path as described in section 6, this reduces to 

``\mozilla-build\start-msvc9.bat``
``cd Repositories/SWBuild``
``source setup debug SW ~/Apps``
``cd mozilla``
``make -f client.mk build``
``install``
``~/Apps/debug/SW/sw.exe``

# Maintainer wanted
I would like it if someone interested in this project would take on the duties of maintaining it, such as approving submitted patches and improvements. If interested, please contact me at licensemgr@mackichan.com.

# Debugging
Scientific Word is written primarily in C++ and JavaScript. The C++ portions can be debugged in Visual Studio or in VSCode. Neither one, as far as I know, works well with JavaScript. The JavaScript debugger extensions reportedly do not work reliably with the older JavaScript implementation in Mozilla. To debug JavaScript in SW, use the Venkman debugger that is built into the program. If the "JavaScript debugger..." item does not show on the Tools menu (It does by default as of Dec 2, 2026), it can be activated with a preference (``Tools/Preferences.../Advanced/`` and set ``swp.debugtools`` to ``true``). 

One of the problems with working with this repository is that a lot of the documentation of the Mozilla project as it existed around 2010 is difficult to find and frequently is on the Wayback Machine. Fortunately, the training of Claude and other LLMs seems to include the 'classics'; Claude seems to be very knowledgeable about changes in the Mozilla tools that happened in the time of the development of Scientific Word.

# Suggested projects
There is a list of suggested projects in the file [Sciword suggested projects](Sciword%20suggested%20projects.md). It contains several suggestions to improve the build process, as well as a few suggested features and other improvements to the program.

[^1]: It is possible that eliminating or modifying the lines in the ``mozilla/filters/makefile.in`` file that include the libtci directory might suffice.