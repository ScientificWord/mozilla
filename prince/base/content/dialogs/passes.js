Components.utils.import('resource://app/modules/os.jsm');
Components.utils.import("resource://app/modules/msiEditorDefinitions.jsm");

#include ../productname.inc
#include ../shortName.inc

var proc;
var passData;
var compileInfo;
var showdialog;
var previewPDF;
var os = getOS(window);
var sentinel = null;
var blocking = false; // set whether blocking or not.
var finalpause = false; // set whether to pause after the final pass or not.
var timer = Components.classes["@mozilla.org/timer;1"]
                    .createInstance(Components.interfaces.nsITimer);

function getFinalPause()
{
  var prefs = GetPrefs();
  finalpause = prefs.getBoolPref("swp.user_wants_pause_after_compile");
  return finalpause;
}

function runPass(executable, passArgs, pauseAfter)
{
  if (os == "win") {
    var commandArgs = ["/c", "start", "Processing TeX", "/wait", executable.path];
    var executableArgs = passArgs.slice();
    if (pauseAfter && finalpause)
      executableArgs.splice(5, 0, "--pause");
    commandArgs = commandArgs.concat(executableArgs);
    proc.run(false, commandArgs, commandArgs.length);
  } else {
    var process = Components.classes["@mozilla.org/process/util;1"].createInstance(Components.interfaces.nsIProcess);
    process.init(executable);
    process.run(blocking, passArgs, passArgs.length);
  }
}

var timerCallback =
{
  timercopy: timer,
  notify: function(timer)
    {
      if (timer && (this.timercopy !== timer)) this.timercopy = timer;
      if (sentinel == null)
      {
         if (this.timercopy) this.timercopy.cancel();
         return;
      }
      if (sentinel.exists())
      {
        if (passData.passCounter < passData.passCount)
        {
          if (showdialog) setProgressStatement(false);
          sentinel.remove(false);
          if (passData.runBibTeX)
          {
            runPass(passData.bibtexexe, passData.args);
            passData.runBibTeX = false;
          }
          else if (passData.runMakeIndex)
          {
            runPass(passData.indexexe, passData.args);
            passData.runMakeIndex = false;
          }
          else
          {
            passData.passCounter++;
            runPass(passData.file, passData.args, passData.passCounter >= passData.passCount);
          }
        }
        else{
          timer.cancel();
          timer = null;
          if (showdialog) {
            SaveWindowLocation();
            setProgressStatement(true);
            var dlg = document.getElementById("passesDlg");
          }
          var outputfile = Components.classes["@mozilla.org/file/local;1"].createInstance(Components.interfaces.nsILocalFile);
          outputfile.initWithPath( passData.outputDir );
          var tempOutputfile;
          tempOutputfile = outputfile.clone();
          var leaf = productShortName+".pdf";
          outputfile.append("main.pdf"); // outputfile is now main.pdf. This is the result of the compilation.
          tempOutputfile.append(leaf); // this is SWP.pdf which is the new name of main.pdf if there is no collision.
          var n = 0;
          msidump("Leaf is "+leaf+"\n");
          while (tempOutputfile.exists())
          {
            leaf = productShortName+(n++)+".pdf";
            tempOutputfile = tempOutputfile.parent;
            tempOutputfile.append(leaf);
          }
          // now tempOutputfile's leaf is SWP[n].pdf, and doesn't exist.
          if (outputfile.exists())
          {
            outputfile.moveTo(null, leaf);     // rename main.pdf to SWP[i].pdf
          }
          previewPDF(outputfile);
          if (showdialog) {
//            dlg.getButton('cancel').oncommand();
            dlg.cancelDialog();
          }

        }
      }
    }
 }

function initForSilentCompile(aPassData, aCompileInfo, aShowdialog, callbackFn) // an alternative to using the dialog
{
  var prefs = GetPrefs();
  var bibinputs;
  var bstinputs;
  passData = aPassData;
  showdialog = aShowdialog;
  compileInfo = aCompileInfo;
  previewPDF = callbackFn;
  passData.passCounter = 1;
  sentinel = Components.classes["@mozilla.org/file/local;1"].
      createInstance(Components.interfaces.nsILocalFile);
  sentinel.initWithPath(passData.outputDir);
  sentinel.append("sentinel");
  if (sentinel.exists()) sentinel.remove(false);
  if (passData.runBibTeX)
  {
    bibinputs = prefs.getCharPref("swp.bibtex.dir");
    if (bibinputs.length > 0) {
      passData.args.push('-d');
      passData.args.push(bibinputs);
    }
  }
  if (os == "win") {
    var cmd = Components.classes["@mozilla.org/file/local;1"].createInstance(Components.interfaces.nsILocalFile);
    cmd.initWithPath("C:\\Windows\\System32\\cmd.exe");
    proc = Components.classes["@mozilla.org/process/util;1"].createInstance(Components.interfaces.nsIProcess);
    proc.init(cmd);
  }
  runPass(passData.file, passData.args, passData.passCounter >= passData.passCount);
  timer.initWithCallback( timerCallback, 250, 1);
}

function Init()
{
//  var prefs = GetPrefs();
  finalpause = getFinalPause();
  passData = window.arguments[0];
  passData.passCounter = 1;
  compileInfo = window.arguments[1];
  showdialog = window.arguments[2];
  previewPDF = window.arguments[3];
  var dlg = document.getElementById("passesDlg");
  dlg.getButton("accept").disabled = true;
  dlg.getButton("cancel").disabled = false;
  // set up the first pass
  setProgressStatement(false);
  document.getElementById("numpasses").value = passData.passCount;
  initForSilentCompile(passData, compileInfo, true, previewPDF);
}

function setProgressStatement(done)
{
  var progressStatement = "";
  if (done)
  {
    progressStatement = document.getElementById("doneMessage").value;
    document.documentElement.setAttribute("buttonlabelcancel", document.documentElement.getAttribute("buttonlabelclose"));
    progressStatement="Done!";
  }
  else
  {
    progressStatement = document.getElementById("passStatusTemplate").value;
    progressStatement = progressStatement.replace("#n", (Number(passData.passCounter)));
    progressStatement = progressStatement.replace("#m", (Number(passData.passCount)));
  }
  document.getElementById("passStatus").value = progressStatement;
}


function onCancel()
{
  try {
    if (timer) timer.cancel();
    timer=null;
    if (sentinel.exists()) sentinel.remove(false);
    Components.utils.reportError("in onCancel\n");
    SaveWindowLocation();
    var focusedWindow = top.document.commandDispatcher.focusedWindow;
    if (focusedWindow)
      focusedWindow.focus();
  } finally {
    window.close();
  }
  return true;
}


function onAccept()
{
  try {
    if (timer) timer.cancel();
    timer=null;
    if (sentinel && sentinel.exists()) sentinel.remove(false);
    Components.utils.reportError("in onAccept\n");
    SaveWindowLocation();
  }
  catch(e) {}
  return true;
}


function newPasses()
{
  passData.passCount = document.getElementById("numpasses").value;
  setProgressStatement();
}
