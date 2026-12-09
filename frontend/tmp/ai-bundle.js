(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/react/cjs/react.development.js
  var require_react_development = __commonJS({
    "node_modules/react/cjs/react.development.js"(exports, module) {
      "use strict";
      (function() {
        function defineDeprecationWarning(methodName, info) {
          Object.defineProperty(Component.prototype, methodName, {
            get: function() {
              console.warn(
                "%s(...) is deprecated in plain JavaScript React classes. %s",
                info[0],
                info[1]
              );
            }
          });
        }
        function getIteratorFn(maybeIterable) {
          if (null === maybeIterable || "object" !== typeof maybeIterable)
            return null;
          maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
          return "function" === typeof maybeIterable ? maybeIterable : null;
        }
        function warnNoop(publicInstance, callerName) {
          publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
          var warningKey = publicInstance + "." + callerName;
          didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error(
            "Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.",
            callerName,
            publicInstance
          ), didWarnStateUpdateForUnmountedComponent[warningKey] = true);
        }
        function Component(props, context, updater) {
          this.props = props;
          this.context = context;
          this.refs = emptyObject;
          this.updater = updater || ReactNoopUpdateQueue;
        }
        function ComponentDummy() {
        }
        function PureComponent(props, context, updater) {
          this.props = props;
          this.context = context;
          this.refs = emptyObject;
          this.updater = updater || ReactNoopUpdateQueue;
        }
        function noop() {
        }
        function testStringCoercion(value) {
          return "" + value;
        }
        function checkKeyStringCoercion(value) {
          try {
            testStringCoercion(value);
            var JSCompiler_inline_result = false;
          } catch (e) {
            JSCompiler_inline_result = true;
          }
          if (JSCompiler_inline_result) {
            JSCompiler_inline_result = console;
            var JSCompiler_temp_const = JSCompiler_inline_result.error;
            var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
            JSCompiler_temp_const.call(
              JSCompiler_inline_result,
              "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
              JSCompiler_inline_result$jscomp$0
            );
            return testStringCoercion(value);
          }
        }
        function getComponentNameFromType(type) {
          if (null == type) return null;
          if ("function" === typeof type)
            return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
          if ("string" === typeof type) return type;
          switch (type) {
            case REACT_FRAGMENT_TYPE:
              return "Fragment";
            case REACT_PROFILER_TYPE:
              return "Profiler";
            case REACT_STRICT_MODE_TYPE:
              return "StrictMode";
            case REACT_SUSPENSE_TYPE:
              return "Suspense";
            case REACT_SUSPENSE_LIST_TYPE:
              return "SuspenseList";
            case REACT_ACTIVITY_TYPE:
              return "Activity";
          }
          if ("object" === typeof type)
            switch ("number" === typeof type.tag && console.error(
              "Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."
            ), type.$$typeof) {
              case REACT_PORTAL_TYPE:
                return "Portal";
              case REACT_CONTEXT_TYPE:
                return type.displayName || "Context";
              case REACT_CONSUMER_TYPE:
                return (type._context.displayName || "Context") + ".Consumer";
              case REACT_FORWARD_REF_TYPE:
                var innerType = type.render;
                type = type.displayName;
                type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
                return type;
              case REACT_MEMO_TYPE:
                return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
              case REACT_LAZY_TYPE:
                innerType = type._payload;
                type = type._init;
                try {
                  return getComponentNameFromType(type(innerType));
                } catch (x) {
                }
            }
          return null;
        }
        function getTaskName(type) {
          if (type === REACT_FRAGMENT_TYPE) return "<>";
          if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE)
            return "<...>";
          try {
            var name = getComponentNameFromType(type);
            return name ? "<" + name + ">" : "<...>";
          } catch (x) {
            return "<...>";
          }
        }
        function getOwner() {
          var dispatcher = ReactSharedInternals.A;
          return null === dispatcher ? null : dispatcher.getOwner();
        }
        function UnknownOwner() {
          return Error("react-stack-top-frame");
        }
        function hasValidKey(config) {
          if (hasOwnProperty.call(config, "key")) {
            var getter = Object.getOwnPropertyDescriptor(config, "key").get;
            if (getter && getter.isReactWarning) return false;
          }
          return void 0 !== config.key;
        }
        function defineKeyPropWarningGetter(props, displayName) {
          function warnAboutAccessingKey() {
            specialPropKeyWarningShown || (specialPropKeyWarningShown = true, console.error(
              "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
              displayName
            ));
          }
          warnAboutAccessingKey.isReactWarning = true;
          Object.defineProperty(props, "key", {
            get: warnAboutAccessingKey,
            configurable: true
          });
        }
        function elementRefGetterWithDeprecationWarning() {
          var componentName = getComponentNameFromType(this.type);
          didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = true, console.error(
            "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."
          ));
          componentName = this.props.ref;
          return void 0 !== componentName ? componentName : null;
        }
        function ReactElement(type, key, props, owner, debugStack, debugTask) {
          var refProp = props.ref;
          type = {
            $$typeof: REACT_ELEMENT_TYPE,
            type,
            key,
            props,
            _owner: owner
          };
          null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
            enumerable: false,
            get: elementRefGetterWithDeprecationWarning
          }) : Object.defineProperty(type, "ref", { enumerable: false, value: null });
          type._store = {};
          Object.defineProperty(type._store, "validated", {
            configurable: false,
            enumerable: false,
            writable: true,
            value: 0
          });
          Object.defineProperty(type, "_debugInfo", {
            configurable: false,
            enumerable: false,
            writable: true,
            value: null
          });
          Object.defineProperty(type, "_debugStack", {
            configurable: false,
            enumerable: false,
            writable: true,
            value: debugStack
          });
          Object.defineProperty(type, "_debugTask", {
            configurable: false,
            enumerable: false,
            writable: true,
            value: debugTask
          });
          Object.freeze && (Object.freeze(type.props), Object.freeze(type));
          return type;
        }
        function cloneAndReplaceKey(oldElement, newKey) {
          newKey = ReactElement(
            oldElement.type,
            newKey,
            oldElement.props,
            oldElement._owner,
            oldElement._debugStack,
            oldElement._debugTask
          );
          oldElement._store && (newKey._store.validated = oldElement._store.validated);
          return newKey;
        }
        function validateChildKeys(node) {
          isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
        }
        function isValidElement(object) {
          return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
        }
        function escape(key) {
          var escaperLookup = { "=": "=0", ":": "=2" };
          return "$" + key.replace(/[=:]/g, function(match) {
            return escaperLookup[match];
          });
        }
        function getElementKey(element, index) {
          return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape("" + element.key)) : index.toString(36);
        }
        function resolveThenable(thenable) {
          switch (thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
            default:
              switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
                function(fulfilledValue) {
                  "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
                },
                function(error) {
                  "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
                }
              )), thenable.status) {
                case "fulfilled":
                  return thenable.value;
                case "rejected":
                  throw thenable.reason;
              }
          }
          throw thenable;
        }
        function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
          var type = typeof children;
          if ("undefined" === type || "boolean" === type) children = null;
          var invokeCallback = false;
          if (null === children) invokeCallback = true;
          else
            switch (type) {
              case "bigint":
              case "string":
              case "number":
                invokeCallback = true;
                break;
              case "object":
                switch (children.$$typeof) {
                  case REACT_ELEMENT_TYPE:
                  case REACT_PORTAL_TYPE:
                    invokeCallback = true;
                    break;
                  case REACT_LAZY_TYPE:
                    return invokeCallback = children._init, mapIntoArray(
                      invokeCallback(children._payload),
                      array,
                      escapedPrefix,
                      nameSoFar,
                      callback
                    );
                }
            }
          if (invokeCallback) {
            invokeCallback = children;
            callback = callback(invokeCallback);
            var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
            isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
              return c;
            })) : null != callback && (isValidElement(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(
              callback,
              escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(
                userProvidedKeyEscapeRegex,
                "$&/"
              ) + "/") + childKey
            ), "" !== nameSoFar && null != invokeCallback && isValidElement(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
            return 1;
          }
          invokeCallback = 0;
          childKey = "" === nameSoFar ? "." : nameSoFar + ":";
          if (isArrayImpl(children))
            for (var i = 0; i < children.length; i++)
              nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
                nameSoFar,
                array,
                escapedPrefix,
                type,
                callback
              );
          else if (i = getIteratorFn(children), "function" === typeof i)
            for (i === children.entries && (didWarnAboutMaps || console.warn(
              "Using Maps as children is not supported. Use an array of keyed ReactElements instead."
            ), didWarnAboutMaps = true), children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
              nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
                nameSoFar,
                array,
                escapedPrefix,
                type,
                callback
              );
          else if ("object" === type) {
            if ("function" === typeof children.then)
              return mapIntoArray(
                resolveThenable(children),
                array,
                escapedPrefix,
                nameSoFar,
                callback
              );
            array = String(children);
            throw Error(
              "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
            );
          }
          return invokeCallback;
        }
        function mapChildren(children, func, context) {
          if (null == children) return children;
          var result = [], count = 0;
          mapIntoArray(children, result, "", "", function(child) {
            return func.call(context, child, count++);
          });
          return result;
        }
        function lazyInitializer(payload) {
          if (-1 === payload._status) {
            var ioInfo = payload._ioInfo;
            null != ioInfo && (ioInfo.start = ioInfo.end = performance.now());
            ioInfo = payload._result;
            var thenable = ioInfo();
            thenable.then(
              function(moduleObject) {
                if (0 === payload._status || -1 === payload._status) {
                  payload._status = 1;
                  payload._result = moduleObject;
                  var _ioInfo = payload._ioInfo;
                  null != _ioInfo && (_ioInfo.end = performance.now());
                  void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
                }
              },
              function(error) {
                if (0 === payload._status || -1 === payload._status) {
                  payload._status = 2;
                  payload._result = error;
                  var _ioInfo2 = payload._ioInfo;
                  null != _ioInfo2 && (_ioInfo2.end = performance.now());
                  void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
                }
              }
            );
            ioInfo = payload._ioInfo;
            if (null != ioInfo) {
              ioInfo.value = thenable;
              var displayName = thenable.displayName;
              "string" === typeof displayName && (ioInfo.name = displayName);
            }
            -1 === payload._status && (payload._status = 0, payload._result = thenable);
          }
          if (1 === payload._status)
            return ioInfo = payload._result, void 0 === ioInfo && console.error(
              "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?",
              ioInfo
            ), "default" in ioInfo || console.error(
              "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))",
              ioInfo
            ), ioInfo.default;
          throw payload._result;
        }
        function resolveDispatcher() {
          var dispatcher = ReactSharedInternals.H;
          null === dispatcher && console.error(
            "Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem."
          );
          return dispatcher;
        }
        function releaseAsyncTransition() {
          ReactSharedInternals.asyncTransitions--;
        }
        function enqueueTask(task) {
          if (null === enqueueTaskImpl)
            try {
              var requireString = ("require" + Math.random()).slice(0, 7);
              enqueueTaskImpl = (module && module[requireString]).call(
                module,
                "timers"
              ).setImmediate;
            } catch (_err) {
              enqueueTaskImpl = function(callback) {
                false === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = true, "undefined" === typeof MessageChannel && console.error(
                  "This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."
                ));
                var channel = new MessageChannel();
                channel.port1.onmessage = callback;
                channel.port2.postMessage(void 0);
              };
            }
          return enqueueTaskImpl(task);
        }
        function aggregateErrors(errors) {
          return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
        }
        function popActScope(prevActQueue, prevActScopeDepth) {
          prevActScopeDepth !== actScopeDepth - 1 && console.error(
            "You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. "
          );
          actScopeDepth = prevActScopeDepth;
        }
        function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
          var queue = ReactSharedInternals.actQueue;
          if (null !== queue)
            if (0 !== queue.length)
              try {
                flushActQueue(queue);
                enqueueTask(function() {
                  return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
                });
                return;
              } catch (error) {
                ReactSharedInternals.thrownErrors.push(error);
              }
            else ReactSharedInternals.actQueue = null;
          0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve(returnValue);
        }
        function flushActQueue(queue) {
          if (!isFlushing) {
            isFlushing = true;
            var i = 0;
            try {
              for (; i < queue.length; i++) {
                var callback = queue[i];
                do {
                  ReactSharedInternals.didUsePromise = false;
                  var continuation = callback(false);
                  if (null !== continuation) {
                    if (ReactSharedInternals.didUsePromise) {
                      queue[i] = callback;
                      queue.splice(0, i);
                      return;
                    }
                    callback = continuation;
                  } else break;
                } while (1);
              }
              queue.length = 0;
            } catch (error) {
              queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
            } finally {
              isFlushing = false;
            }
          }
        }
        "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
        var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo"), REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
          isMounted: function() {
            return false;
          },
          enqueueForceUpdate: function(publicInstance) {
            warnNoop(publicInstance, "forceUpdate");
          },
          enqueueReplaceState: function(publicInstance) {
            warnNoop(publicInstance, "replaceState");
          },
          enqueueSetState: function(publicInstance) {
            warnNoop(publicInstance, "setState");
          }
        }, assign = Object.assign, emptyObject = {};
        Object.freeze(emptyObject);
        Component.prototype.isReactComponent = {};
        Component.prototype.setState = function(partialState, callback) {
          if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
            throw Error(
              "takes an object of state variables to update or a function which returns an object of state variables."
            );
          this.updater.enqueueSetState(this, partialState, callback, "setState");
        };
        Component.prototype.forceUpdate = function(callback) {
          this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
        };
        var deprecatedAPIs = {
          isMounted: [
            "isMounted",
            "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."
          ],
          replaceState: [
            "replaceState",
            "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."
          ]
        };
        for (fnName in deprecatedAPIs)
          deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
        ComponentDummy.prototype = Component.prototype;
        deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
        deprecatedAPIs.constructor = PureComponent;
        assign(deprecatedAPIs, Component.prototype);
        deprecatedAPIs.isPureReactComponent = true;
        var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference"), ReactSharedInternals = {
          H: null,
          A: null,
          T: null,
          S: null,
          actQueue: null,
          asyncTransitions: 0,
          isBatchingLegacy: false,
          didScheduleLegacyUpdate: false,
          didUsePromise: false,
          thrownErrors: [],
          getCurrentStack: null,
          recentlyCreatedOwnerStacks: 0
        }, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
          return null;
        };
        deprecatedAPIs = {
          react_stack_bottom_frame: function(callStackForError) {
            return callStackForError();
          }
        };
        var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
        var didWarnAboutElementRef = {};
        var unknownOwnerDebugStack = deprecatedAPIs.react_stack_bottom_frame.bind(
          deprecatedAPIs,
          UnknownOwner
        )();
        var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
        var didWarnAboutMaps = false, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
          if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
            var event = new window.ErrorEvent("error", {
              bubbles: true,
              cancelable: true,
              message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
              error
            });
            if (!window.dispatchEvent(event)) return;
          } else if ("object" === typeof process && "function" === typeof process.emit) {
            process.emit("uncaughtException", error);
            return;
          }
          console.error(error);
        }, didWarnAboutMessageChannel = false, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = false, isFlushing = false, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
          queueMicrotask(function() {
            return queueMicrotask(callback);
          });
        } : enqueueTask;
        deprecatedAPIs = Object.freeze({
          __proto__: null,
          c: function(size) {
            return resolveDispatcher().useMemoCache(size);
          }
        });
        var fnName = {
          map: mapChildren,
          forEach: function(children, forEachFunc, forEachContext) {
            mapChildren(
              children,
              function() {
                forEachFunc.apply(this, arguments);
              },
              forEachContext
            );
          },
          count: function(children) {
            var n = 0;
            mapChildren(children, function() {
              n++;
            });
            return n;
          },
          toArray: function(children) {
            return mapChildren(children, function(child) {
              return child;
            }) || [];
          },
          only: function(children) {
            if (!isValidElement(children))
              throw Error(
                "React.Children.only expected to receive a single React element child."
              );
            return children;
          }
        };
        exports.Activity = REACT_ACTIVITY_TYPE;
        exports.Children = fnName;
        exports.Component = Component;
        exports.Fragment = REACT_FRAGMENT_TYPE;
        exports.Profiler = REACT_PROFILER_TYPE;
        exports.PureComponent = PureComponent;
        exports.StrictMode = REACT_STRICT_MODE_TYPE;
        exports.Suspense = REACT_SUSPENSE_TYPE;
        exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
        exports.__COMPILER_RUNTIME = deprecatedAPIs;
        exports.act = function(callback) {
          var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
          actScopeDepth++;
          var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = false;
          try {
            var result = callback();
          } catch (error) {
            ReactSharedInternals.thrownErrors.push(error);
          }
          if (0 < ReactSharedInternals.thrownErrors.length)
            throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
          if (null !== result && "object" === typeof result && "function" === typeof result.then) {
            var thenable = result;
            queueSeveralMicrotasks(function() {
              didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
                "You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"
              ));
            });
            return {
              then: function(resolve, reject) {
                didAwaitActCall = true;
                thenable.then(
                  function(returnValue) {
                    popActScope(prevActQueue, prevActScopeDepth);
                    if (0 === prevActScopeDepth) {
                      try {
                        flushActQueue(queue), enqueueTask(function() {
                          return recursivelyFlushAsyncActWork(
                            returnValue,
                            resolve,
                            reject
                          );
                        });
                      } catch (error$0) {
                        ReactSharedInternals.thrownErrors.push(error$0);
                      }
                      if (0 < ReactSharedInternals.thrownErrors.length) {
                        var _thrownError = aggregateErrors(
                          ReactSharedInternals.thrownErrors
                        );
                        ReactSharedInternals.thrownErrors.length = 0;
                        reject(_thrownError);
                      }
                    } else resolve(returnValue);
                  },
                  function(error) {
                    popActScope(prevActQueue, prevActScopeDepth);
                    0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(
                      ReactSharedInternals.thrownErrors
                    ), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
                  }
                );
              }
            };
          }
          var returnValue$jscomp$0 = result;
          popActScope(prevActQueue, prevActScopeDepth);
          0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
            didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
              "A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"
            ));
          }), ReactSharedInternals.actQueue = null);
          if (0 < ReactSharedInternals.thrownErrors.length)
            throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
          return {
            then: function(resolve, reject) {
              didAwaitActCall = true;
              0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
                return recursivelyFlushAsyncActWork(
                  returnValue$jscomp$0,
                  resolve,
                  reject
                );
              })) : resolve(returnValue$jscomp$0);
            }
          };
        };
        exports.cache = function(fn) {
          return function() {
            return fn.apply(null, arguments);
          };
        };
        exports.cacheSignal = function() {
          return null;
        };
        exports.captureOwnerStack = function() {
          var getCurrentStack = ReactSharedInternals.getCurrentStack;
          return null === getCurrentStack ? null : getCurrentStack();
        };
        exports.cloneElement = function(element, config, children) {
          if (null === element || void 0 === element)
            throw Error(
              "The argument must be a React element, but you passed " + element + "."
            );
          var props = assign({}, element.props), key = element.key, owner = element._owner;
          if (null != config) {
            var JSCompiler_inline_result;
            a: {
              if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(
                config,
                "ref"
              ).get) && JSCompiler_inline_result.isReactWarning) {
                JSCompiler_inline_result = false;
                break a;
              }
              JSCompiler_inline_result = void 0 !== config.ref;
            }
            JSCompiler_inline_result && (owner = getOwner());
            hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
            for (propName in config)
              !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
          }
          var propName = arguments.length - 2;
          if (1 === propName) props.children = children;
          else if (1 < propName) {
            JSCompiler_inline_result = Array(propName);
            for (var i = 0; i < propName; i++)
              JSCompiler_inline_result[i] = arguments[i + 2];
            props.children = JSCompiler_inline_result;
          }
          props = ReactElement(
            element.type,
            key,
            props,
            owner,
            element._debugStack,
            element._debugTask
          );
          for (key = 2; key < arguments.length; key++)
            validateChildKeys(arguments[key]);
          return props;
        };
        exports.createContext = function(defaultValue) {
          defaultValue = {
            $$typeof: REACT_CONTEXT_TYPE,
            _currentValue: defaultValue,
            _currentValue2: defaultValue,
            _threadCount: 0,
            Provider: null,
            Consumer: null
          };
          defaultValue.Provider = defaultValue;
          defaultValue.Consumer = {
            $$typeof: REACT_CONSUMER_TYPE,
            _context: defaultValue
          };
          defaultValue._currentRenderer = null;
          defaultValue._currentRenderer2 = null;
          return defaultValue;
        };
        exports.createElement = function(type, config, children) {
          for (var i = 2; i < arguments.length; i++)
            validateChildKeys(arguments[i]);
          i = {};
          var key = null;
          if (null != config)
            for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = true, console.warn(
              "Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform"
            )), hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key), config)
              hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
          var childrenLength = arguments.length - 2;
          if (1 === childrenLength) i.children = children;
          else if (1 < childrenLength) {
            for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++)
              childArray[_i] = arguments[_i + 2];
            Object.freeze && Object.freeze(childArray);
            i.children = childArray;
          }
          if (type && type.defaultProps)
            for (propName in childrenLength = type.defaultProps, childrenLength)
              void 0 === i[propName] && (i[propName] = childrenLength[propName]);
          key && defineKeyPropWarningGetter(
            i,
            "function" === typeof type ? type.displayName || type.name || "Unknown" : type
          );
          var propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
          return ReactElement(
            type,
            key,
            i,
            getOwner(),
            propName ? Error("react-stack-top-frame") : unknownOwnerDebugStack,
            propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask
          );
        };
        exports.createRef = function() {
          var refObject = { current: null };
          Object.seal(refObject);
          return refObject;
        };
        exports.forwardRef = function(render) {
          null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error(
            "forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...))."
          ) : "function" !== typeof render ? console.error(
            "forwardRef requires a render function but was given %s.",
            null === render ? "null" : typeof render
          ) : 0 !== render.length && 2 !== render.length && console.error(
            "forwardRef render functions accept exactly two parameters: props and ref. %s",
            1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined."
          );
          null != render && null != render.defaultProps && console.error(
            "forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?"
          );
          var elementType = { $$typeof: REACT_FORWARD_REF_TYPE, render }, ownName;
          Object.defineProperty(elementType, "displayName", {
            enumerable: false,
            configurable: true,
            get: function() {
              return ownName;
            },
            set: function(name) {
              ownName = name;
              render.name || render.displayName || (Object.defineProperty(render, "name", { value: name }), render.displayName = name);
            }
          });
          return elementType;
        };
        exports.isValidElement = isValidElement;
        exports.lazy = function(ctor) {
          ctor = { _status: -1, _result: ctor };
          var lazyType = {
            $$typeof: REACT_LAZY_TYPE,
            _payload: ctor,
            _init: lazyInitializer
          }, ioInfo = {
            name: "lazy",
            start: -1,
            end: -1,
            value: null,
            owner: null,
            debugStack: Error("react-stack-top-frame"),
            debugTask: console.createTask ? console.createTask("lazy()") : null
          };
          ctor._ioInfo = ioInfo;
          lazyType._debugInfo = [{ awaited: ioInfo }];
          return lazyType;
        };
        exports.memo = function(type, compare) {
          null == type && console.error(
            "memo: The first argument must be a component. Instead received: %s",
            null === type ? "null" : typeof type
          );
          compare = {
            $$typeof: REACT_MEMO_TYPE,
            type,
            compare: void 0 === compare ? null : compare
          };
          var ownName;
          Object.defineProperty(compare, "displayName", {
            enumerable: false,
            configurable: true,
            get: function() {
              return ownName;
            },
            set: function(name) {
              ownName = name;
              type.name || type.displayName || (Object.defineProperty(type, "name", { value: name }), type.displayName = name);
            }
          });
          return compare;
        };
        exports.startTransition = function(scope) {
          var prevTransition = ReactSharedInternals.T, currentTransition = {};
          currentTransition._updatedFibers = /* @__PURE__ */ new Set();
          ReactSharedInternals.T = currentTransition;
          try {
            var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
            null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
            "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && (ReactSharedInternals.asyncTransitions++, returnValue.then(releaseAsyncTransition, releaseAsyncTransition), returnValue.then(noop, reportGlobalError));
          } catch (error) {
            reportGlobalError(error);
          } finally {
            null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn(
              "Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."
            )), null !== prevTransition && null !== currentTransition.types && (null !== prevTransition.types && prevTransition.types !== currentTransition.types && console.error(
              "We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."
            ), prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
          }
        };
        exports.unstable_useCacheRefresh = function() {
          return resolveDispatcher().useCacheRefresh();
        };
        exports.use = function(usable) {
          return resolveDispatcher().use(usable);
        };
        exports.useActionState = function(action, initialState, permalink) {
          return resolveDispatcher().useActionState(
            action,
            initialState,
            permalink
          );
        };
        exports.useCallback = function(callback, deps) {
          return resolveDispatcher().useCallback(callback, deps);
        };
        exports.useContext = function(Context) {
          var dispatcher = resolveDispatcher();
          Context.$$typeof === REACT_CONSUMER_TYPE && console.error(
            "Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?"
          );
          return dispatcher.useContext(Context);
        };
        exports.useDebugValue = function(value, formatterFn) {
          return resolveDispatcher().useDebugValue(value, formatterFn);
        };
        exports.useDeferredValue = function(value, initialValue) {
          return resolveDispatcher().useDeferredValue(value, initialValue);
        };
        exports.useEffect = function(create, deps) {
          null == create && console.warn(
            "React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?"
          );
          return resolveDispatcher().useEffect(create, deps);
        };
        exports.useEffectEvent = function(callback) {
          return resolveDispatcher().useEffectEvent(callback);
        };
        exports.useId = function() {
          return resolveDispatcher().useId();
        };
        exports.useImperativeHandle = function(ref, create, deps) {
          return resolveDispatcher().useImperativeHandle(ref, create, deps);
        };
        exports.useInsertionEffect = function(create, deps) {
          null == create && console.warn(
            "React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?"
          );
          return resolveDispatcher().useInsertionEffect(create, deps);
        };
        exports.useLayoutEffect = function(create, deps) {
          null == create && console.warn(
            "React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?"
          );
          return resolveDispatcher().useLayoutEffect(create, deps);
        };
        exports.useMemo = function(create, deps) {
          return resolveDispatcher().useMemo(create, deps);
        };
        exports.useOptimistic = function(passthrough, reducer) {
          return resolveDispatcher().useOptimistic(passthrough, reducer);
        };
        exports.useReducer = function(reducer, initialArg, init) {
          return resolveDispatcher().useReducer(reducer, initialArg, init);
        };
        exports.useRef = function(initialValue) {
          return resolveDispatcher().useRef(initialValue);
        };
        exports.useState = function(initialState) {
          return resolveDispatcher().useState(initialState);
        };
        exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
          return resolveDispatcher().useSyncExternalStore(
            subscribe,
            getSnapshot,
            getServerSnapshot
          );
        };
        exports.useTransition = function() {
          return resolveDispatcher().useTransition();
        };
        exports.version = "19.2.8";
        "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
      })();
    }
  });

  // node_modules/react/index.js
  var require_react = __commonJS({
    "node_modules/react/index.js"(exports, module) {
      "use strict";
      if (false) {
        module.exports = null;
      } else {
        module.exports = require_react_development();
      }
    }
  });

  // node_modules/react/cjs/react-jsx-runtime.development.js
  var require_react_jsx_runtime_development = __commonJS({
    "node_modules/react/cjs/react-jsx-runtime.development.js"(exports) {
      "use strict";
      (function() {
        function getComponentNameFromType(type) {
          if (null == type) return null;
          if ("function" === typeof type)
            return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
          if ("string" === typeof type) return type;
          switch (type) {
            case REACT_FRAGMENT_TYPE:
              return "Fragment";
            case REACT_PROFILER_TYPE:
              return "Profiler";
            case REACT_STRICT_MODE_TYPE:
              return "StrictMode";
            case REACT_SUSPENSE_TYPE:
              return "Suspense";
            case REACT_SUSPENSE_LIST_TYPE:
              return "SuspenseList";
            case REACT_ACTIVITY_TYPE:
              return "Activity";
          }
          if ("object" === typeof type)
            switch ("number" === typeof type.tag && console.error(
              "Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."
            ), type.$$typeof) {
              case REACT_PORTAL_TYPE:
                return "Portal";
              case REACT_CONTEXT_TYPE:
                return type.displayName || "Context";
              case REACT_CONSUMER_TYPE:
                return (type._context.displayName || "Context") + ".Consumer";
              case REACT_FORWARD_REF_TYPE:
                var innerType = type.render;
                type = type.displayName;
                type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
                return type;
              case REACT_MEMO_TYPE:
                return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
              case REACT_LAZY_TYPE:
                innerType = type._payload;
                type = type._init;
                try {
                  return getComponentNameFromType(type(innerType));
                } catch (x) {
                }
            }
          return null;
        }
        function testStringCoercion(value) {
          return "" + value;
        }
        function checkKeyStringCoercion(value) {
          try {
            testStringCoercion(value);
            var JSCompiler_inline_result = false;
          } catch (e) {
            JSCompiler_inline_result = true;
          }
          if (JSCompiler_inline_result) {
            JSCompiler_inline_result = console;
            var JSCompiler_temp_const = JSCompiler_inline_result.error;
            var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
            JSCompiler_temp_const.call(
              JSCompiler_inline_result,
              "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
              JSCompiler_inline_result$jscomp$0
            );
            return testStringCoercion(value);
          }
        }
        function getTaskName(type) {
          if (type === REACT_FRAGMENT_TYPE) return "<>";
          if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE)
            return "<...>";
          try {
            var name = getComponentNameFromType(type);
            return name ? "<" + name + ">" : "<...>";
          } catch (x) {
            return "<...>";
          }
        }
        function getOwner() {
          var dispatcher = ReactSharedInternals.A;
          return null === dispatcher ? null : dispatcher.getOwner();
        }
        function UnknownOwner() {
          return Error("react-stack-top-frame");
        }
        function hasValidKey(config) {
          if (hasOwnProperty.call(config, "key")) {
            var getter = Object.getOwnPropertyDescriptor(config, "key").get;
            if (getter && getter.isReactWarning) return false;
          }
          return void 0 !== config.key;
        }
        function defineKeyPropWarningGetter(props, displayName) {
          function warnAboutAccessingKey() {
            specialPropKeyWarningShown || (specialPropKeyWarningShown = true, console.error(
              "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
              displayName
            ));
          }
          warnAboutAccessingKey.isReactWarning = true;
          Object.defineProperty(props, "key", {
            get: warnAboutAccessingKey,
            configurable: true
          });
        }
        function elementRefGetterWithDeprecationWarning() {
          var componentName = getComponentNameFromType(this.type);
          didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = true, console.error(
            "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."
          ));
          componentName = this.props.ref;
          return void 0 !== componentName ? componentName : null;
        }
        function ReactElement(type, key, props, owner, debugStack, debugTask) {
          var refProp = props.ref;
          type = {
            $$typeof: REACT_ELEMENT_TYPE,
            type,
            key,
            props,
            _owner: owner
          };
          null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
            enumerable: false,
            get: elementRefGetterWithDeprecationWarning
          }) : Object.defineProperty(type, "ref", { enumerable: false, value: null });
          type._store = {};
          Object.defineProperty(type._store, "validated", {
            configurable: false,
            enumerable: false,
            writable: true,
            value: 0
          });
          Object.defineProperty(type, "_debugInfo", {
            configurable: false,
            enumerable: false,
            writable: true,
            value: null
          });
          Object.defineProperty(type, "_debugStack", {
            configurable: false,
            enumerable: false,
            writable: true,
            value: debugStack
          });
          Object.defineProperty(type, "_debugTask", {
            configurable: false,
            enumerable: false,
            writable: true,
            value: debugTask
          });
          Object.freeze && (Object.freeze(type.props), Object.freeze(type));
          return type;
        }
        function jsxDEVImpl(type, config, maybeKey, isStaticChildren, debugStack, debugTask) {
          var children = config.children;
          if (void 0 !== children)
            if (isStaticChildren)
              if (isArrayImpl(children)) {
                for (isStaticChildren = 0; isStaticChildren < children.length; isStaticChildren++)
                  validateChildKeys(children[isStaticChildren]);
                Object.freeze && Object.freeze(children);
              } else
                console.error(
                  "React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead."
                );
            else validateChildKeys(children);
          if (hasOwnProperty.call(config, "key")) {
            children = getComponentNameFromType(type);
            var keys = Object.keys(config).filter(function(k) {
              return "key" !== k;
            });
            isStaticChildren = 0 < keys.length ? "{key: someKey, " + keys.join(": ..., ") + ": ...}" : "{key: someKey}";
            didWarnAboutKeySpread[children + isStaticChildren] || (keys = 0 < keys.length ? "{" + keys.join(": ..., ") + ": ...}" : "{}", console.error(
              'A props object containing a "key" prop is being spread into JSX:\n  let props = %s;\n  <%s {...props} />\nReact keys must be passed directly to JSX without using spread:\n  let props = %s;\n  <%s key={someKey} {...props} />',
              isStaticChildren,
              children,
              keys,
              children
            ), didWarnAboutKeySpread[children + isStaticChildren] = true);
          }
          children = null;
          void 0 !== maybeKey && (checkKeyStringCoercion(maybeKey), children = "" + maybeKey);
          hasValidKey(config) && (checkKeyStringCoercion(config.key), children = "" + config.key);
          if ("key" in config) {
            maybeKey = {};
            for (var propName in config)
              "key" !== propName && (maybeKey[propName] = config[propName]);
          } else maybeKey = config;
          children && defineKeyPropWarningGetter(
            maybeKey,
            "function" === typeof type ? type.displayName || type.name || "Unknown" : type
          );
          return ReactElement(
            type,
            children,
            maybeKey,
            getOwner(),
            debugStack,
            debugTask
          );
        }
        function validateChildKeys(node) {
          isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
        }
        function isValidElement(object) {
          return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
        }
        var React = require_react(), REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo"), REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity"), REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference"), ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, hasOwnProperty = Object.prototype.hasOwnProperty, isArrayImpl = Array.isArray, createTask = console.createTask ? console.createTask : function() {
          return null;
        };
        React = {
          react_stack_bottom_frame: function(callStackForError) {
            return callStackForError();
          }
        };
        var specialPropKeyWarningShown;
        var didWarnAboutElementRef = {};
        var unknownOwnerDebugStack = React.react_stack_bottom_frame.bind(
          React,
          UnknownOwner
        )();
        var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
        var didWarnAboutKeySpread = {};
        exports.Fragment = REACT_FRAGMENT_TYPE;
        exports.jsx = function(type, config, maybeKey) {
          var trackActualOwner = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
          return jsxDEVImpl(
            type,
            config,
            maybeKey,
            false,
            trackActualOwner ? Error("react-stack-top-frame") : unknownOwnerDebugStack,
            trackActualOwner ? createTask(getTaskName(type)) : unknownOwnerDebugTask
          );
        };
        exports.jsxs = function(type, config, maybeKey) {
          var trackActualOwner = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
          return jsxDEVImpl(
            type,
            config,
            maybeKey,
            true,
            trackActualOwner ? Error("react-stack-top-frame") : unknownOwnerDebugStack,
            trackActualOwner ? createTask(getTaskName(type)) : unknownOwnerDebugTask
          );
        };
      })();
    }
  });

  // node_modules/react/jsx-runtime.js
  var require_jsx_runtime = __commonJS({
    "node_modules/react/jsx-runtime.js"(exports, module) {
      "use strict";
      if (false) {
        module.exports = null;
      } else {
        module.exports = require_react_jsx_runtime_development();
      }
    }
  });

  // src/pages/AI.jsx
  var import_react = __toESM(require_react(), 1);
  var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
  var API = "http://localhost:8000/api/v1";
  var token = () => localStorage.getItem("sb_access_token");
  var headers = () => ({ Authorization: `Bearer ${token()}`, "Content-Type": "application/json" });
  var TABS = [
    { id: "chat", label: "Chat" },
    { id: "tools", label: "Tools" },
    { id: "insights", label: "Insights" },
    { id: "permissions", label: "Permissions" }
  ];
  var ROSE = "linear-gradient(135deg, #E889A7, #D66588)";
  var STARTERS = [
    "What should we do this weekend?",
    "What does Manahil love?",
    "Remind me of our plans."
  ];
  function ChatTab() {
    const [conversations, setConversations] = (0, import_react.useState)([]);
    const [activeConvId, setActiveConvId] = (0, import_react.useState)(null);
    const [messages, setMessages] = (0, import_react.useState)([]);
    const [input, setInput] = (0, import_react.useState)("");
    const [sending, setSending] = (0, import_react.useState)(false);
    const [error, setError] = (0, import_react.useState)(null);
    const messagesEndRef = (0, import_react.useRef)(null);
    (0, import_react.useEffect)(() => {
      loadConversations();
    }, []);
    async function loadConversations() {
      try {
        const res = await fetch(`${API}/ai/conversations`, { headers: headers() });
        const data = await res.json();
        setConversations(Array.isArray(data.data) ? data.data : []);
      } catch (e) {
        console.error(e);
      }
    }
    async function openConversation(id) {
      try {
        const res = await fetch(`${API}/ai/conversations/${id}`, { headers: headers() });
        const data = await res.json();
        setMessages(Array.isArray(data.data) ? data.data : []);
        setActiveConvId(id);
        setError(null);
      } catch (e) {
        console.error(e);
      }
    }
    async function removeConversation(id, event) {
      event.stopPropagation();
      try {
        await fetch(`${API}/ai/conversations/${id}`, { method: "DELETE", headers: headers() });
        setConversations((prev) => prev.filter((c) => c.id !== id));
        if (activeConvId === id) {
          setActiveConvId(null);
          setMessages([]);
          setError(null);
        }
      } catch (e) {
        console.error(e);
      }
    }
    function newChat() {
      setActiveConvId(null);
      setMessages([]);
      setError(null);
    }
    (0, import_react.useEffect)(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages]);
    async function handleSend(event) {
      event.preventDefault();
      if (!input.trim() || sending) return;
      const text = input;
      setInput("");
      setError(null);
      setMessages((prev) => [...prev, { role: "user", content: text }]);
      setSending(true);
      try {
        const res = await fetch(`${API}/ai/chat`, {
          method: "POST",
          headers: headers(),
          body: JSON.stringify({ message: text, conversation_id: activeConvId })
        });
        const data = await res.json();
        if (!res.ok || data.detail) {
          setError(data.detail || "Something went wrong.");
        } else if (!data.success) {
          setError(data.message || "Something went wrong.");
        } else {
          const assistant = data.data.response || "";
          setMessages((prev) => [...prev, { role: "assistant", content: assistant }]);
          if (data.data.conversation_id) setActiveConvId(data.data.conversation_id);
          await loadConversations();
        }
      } catch (e) {
        setError("Failed to send message. Please try again.");
      } finally {
        setSending(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        handleSend(event);
      }
    }
    const empty = !activeConvId || messages.length === 0;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: "1.5rem", height: "100%" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", { style: { width: "260px", flexShrink: 0, display: "flex", flexDirection: "column", gap: "1rem" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: newChat, className: "btn-primary", style: { fontFamily: "var(--font-sans)" }, children: "+ New chat" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.5rem" }, children: [
          conversations.map((conv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.6rem 0.75rem", borderRadius: "1rem", background: activeConvId === conv.id ? "var(--color-blush-light)" : "transparent", cursor: "pointer" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: () => openConversation(conv.id), style: { flex: 1, textAlign: "left", background: "none", border: "none", color: activeConvId === conv.id ? "var(--color-wine-deep)" : "rgba(113,57,77,0.7)", fontFamily: "var(--font-sans)", fontSize: "0.85rem", padding: 0, cursor: "pointer" }, children: conv.title || "Conversation" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: (event) => removeConversation(conv.id, event), className: "btn-ghost", style: { fontSize: "0.7rem", padding: "0.25rem 0.5rem" }, children: "Delete" })
          ] }, conv.id)),
          conversations.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.8rem", color: "rgba(113,57,77,0.4)", fontFamily: "var(--font-sans)", padding: "0.75rem", textAlign: "center", margin: 0 }, children: "No conversations yet." })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { flex: 1, overflowY: "auto", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }, children: empty ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.95rem", color: "rgba(113,57,77,0.5)", fontFamily: "var(--font-display)", marginBottom: "1.5rem", marginTop: 0 }, children: "Ask me anything about us." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "center" }, children: STARTERS.map((starter) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: () => setInput(starter), style: { padding: "0.6rem 1rem", borderRadius: "2rem", border: "1.5px solid var(--color-blush)", background: "transparent", color: "rgba(113,57,77,0.7)", fontFamily: "var(--font-sans)", fontSize: "0.8rem", cursor: "pointer" }, children: starter }, starter)) })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          messages.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: "0.2rem", alignSelf: m.role === "user" ? "flex-end" : "flex-start" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em", color: m.role === "user" ? "#D66588" : "rgba(113,57,77,0.4)", fontFamily: "var(--font-sans)", margin: 0 }, children: m.role === "user" ? "You" : "Assistant" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { maxWidth: "75%", padding: "0.75rem 1rem", borderRadius: m.role === "user" ? "1rem 1rem 0 1rem" : "1rem 1rem 1rem 0", background: m.role === "user" ? ROSE : "white", border: m.role === "user" ? "none" : "1.5px solid var(--color-blush)", color: m.role === "user" ? "white" : "rgba(113,57,77,0.9)", fontFamily: "var(--font-sans)", fontSize: "0.9rem", whiteSpace: "pre-wrap", lineHeight: 1.5 }, children: m.content })
          ] }, i)),
          error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.8rem", color: "#C04570", fontFamily: "var(--font-sans)", alignSelf: "flex-start", margin: 0 }, children: error }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: messagesEndRef })
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { padding: "1rem 1.5rem", borderTop: "1px solid rgba(255,212,224,0.4)", display: "flex", gap: "0.5rem" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "textarea",
            {
              value: input,
              onChange: (e) => setInput(e.target.value),
              onKeyDown: handleKeyDown,
              placeholder: "Type a message...",
              rows: 1,
              style: {
                flex: 1,
                minHeight: "2.75rem",
                maxHeight: "120px",
                padding: "0.75rem 1rem",
                borderRadius: "1rem",
                border: "1.5px solid var(--color-blush)",
                outline: "none",
                fontFamily: "var(--font-sans)",
                fontSize: "0.875rem",
                resize: "none",
                boxSizing: "border-box",
                background: "white"
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: handleSend, disabled: sending, className: "btn-primary", style: { padding: "0.625rem 1.25rem", fontSize: "0.85rem" }, children: sending ? "Sending..." : "Send" })
        ] })
      ] })
    ] });
  }
  var TOOLS = [
    { feature: "memory_search", title: "Memory Search", desc: "Search what we\u2019ve shared.", resultKey: "result", inputs: [{ key: "notes", type: "text", label: "What are you looking for?", placeholder: "What are you looking for?" }] },
    { feature: "journal", title: "Journal", desc: "Journal entries by month.", resultKey: "content", inputs: [{ key: "year", type: "number", label: "Year" }, { key: "month", type: "number", label: "Month" }] },
    { feature: "conversation_starters", title: "Conversation Starters", desc: "Ideas for what to talk about.", resultKey: "starters", inputs: [] },
    { feature: "gift_planner", title: "Gift Planner", desc: "Gift ideas within your budget.", resultKey: "suggestions", inputs: [{ key: "budget", type: "text", label: "Budget", placeholder: "e.g. $50" }] },
    { feature: "date_planner", title: "Date Planner", desc: "Plan our next outing.", resultKey: "ideas", inputs: [{ key: "budget", type: "text", label: "Budget", placeholder: "e.g. $100" }, { key: "time_available", type: "text", label: "Time available", placeholder: "e.g. Saturday evening" }] },
    { feature: "letter_writer", title: "Letter Writer", desc: "Write a heartfelt letter.", resultKey: "letter", inputs: [{ key: "letter_type", type: "select", label: "Type", options: ["appreciation", "apology", "love", "encouragement"] }, { key: "notes", type: "text", label: "Notes", placeholder: "What should it say?" }] },
    { feature: "mood_analyzer", title: "Mood Analyzer", desc: "Understand our moods.", resultKey: "analysis", inputs: [] },
    { feature: "health_pulse", title: "Health Pulse", desc: "Check in on well-being.", resultKey: "pulse", inputs: [] },
    { feature: "anniversary_planner", title: "Anniversary Planner", desc: "Celebrate our milestones.", resultKey: "plan", inputs: [] },
    { feature: "trivia_generator", title: "Trivia Generator", desc: "How well do we know each other?", resultKey: "raw", inputs: [] },
    { feature: "challenge_generator", title: "Challenge Generator", desc: "Fun challenges for us.", resultKey: "challenges", inputs: [] },
    { feature: "our_story", title: "Our Story", desc: "Write our story together.", resultKey: "continuation", inputs: [{ key: "starter", type: "text", label: "Starter", placeholder: "Once upon a time,", defaultValue: "Once upon a time," }] },
    { feature: "nickname_generator", title: "Nickname Generator", desc: "Cute names for each other.", resultKey: "nicknames", inputs: [] },
    { feature: "this_time_last_year", title: "This Time Last Year", desc: "A look back.", resultKey: "reflection", inputs: [] },
    { feature: "predictions", title: "Predictions", desc: "What\u2019s ahead for us.", resultKey: "predictions", inputs: [] },
    { feature: "what_we_overcame", title: "What We Overcame", desc: "Our toughest moments.", resultKey: "story", inputs: [] },
    { feature: "conflict_analysis", title: "Conflict Analysis", desc: "Patterns and growth.", resultKey: "patterns", inputs: [] },
    { feature: "love_language", title: "Love Language", desc: "How we express love.", resultKey: "insights", inputs: [] },
    { feature: "year_review", title: "Year Review", desc: "Our year in review.", resultKey: "review", inputs: [{ key: "year", type: "number", label: "Year" }] }
  ];
  function ToolsTab() {
    const [selectedTool, setSelectedTool] = (0, import_react.useState)(null);
    const [inputValues, setInputValues] = (0, import_react.useState)({});
    const [generating, setGenerating] = (0, import_react.useState)(false);
    const [generateError, setGenerateError] = (0, import_react.useState)(null);
    const [result, setResult] = (0, import_react.useState)(null);
    const [savedContent, setSavedContent] = (0, import_react.useState)([]);
    const [savedLoading, setSavedLoading] = (0, import_react.useState)(false);
    const [openId, setOpenId] = (0, import_react.useState)(null);
    const now = /* @__PURE__ */ new Date();
    const defaultYear = String(now.getFullYear());
    const defaultMonth = String(now.getMonth() + 1);
    (0, import_react.useEffect)(() => {
      loadSavedContent();
    }, []);
    async function loadSavedContent() {
      setSavedLoading(true);
      try {
        const res = await fetch(`${API}/ai/content`, { headers: headers() });
        const data = await res.json();
        setSavedContent(Array.isArray(data.data) ? data.data : []);
      } catch (e) {
        console.error(e);
      } finally {
        setSavedLoading(false);
      }
    }
    function selectTool(tool) {
      setSelectedTool(tool);
      setResult(null);
      setGenerateError(null);
      const defaults = {};
      for (const input of tool.inputs) {
        if (input.key === "year") defaults[input.key] = defaultYear;
        else if (input.key === "month") defaults[input.key] = defaultMonth;
        else if (input.defaultValue !== void 0) defaults[input.key] = input.defaultValue;
      }
      setInputValues(defaults);
    }
    function setInput(key, value) {
      setInputValues((prev) => ({ ...prev, [key]: value }));
    }
    function buildPayload() {
      const payload = { feature: selectedTool.feature };
      for (const input of selectedTool.inputs) {
        let value = inputValues[input.key];
        if (value === "" || value === void 0 || value === null) continue;
        if (input.type === "number") {
          value = Number(value);
          if (!Number.isFinite(value)) continue;
        }
        payload[input.key] = value;
      }
      return payload;
    }
    async function handleGenerate() {
      setGenerateError(null);
      setResult(null);
      setGenerating(true);
      try {
        const res = await fetch(`${API}/ai/generate`, {
          method: "POST",
          headers: headers(),
          body: JSON.stringify(buildPayload())
        });
        const data = await res.json();
        if (!res.ok || data.detail) {
          setGenerateError(data.detail || "Something went wrong.");
        } else if (!data.success) {
          setGenerateError(data.message || "Something went wrong.");
        } else {
          const text = String(data.data[selectedTool.resultKey] ?? "");
          setResult({ key: selectedTool.resultKey, text });
          await loadSavedContent();
        }
      } catch (e) {
        setGenerateError("Failed to generate. Please try again.");
      } finally {
        setGenerating(false);
      }
    }
    async function handleCopy(text) {
      try {
        await navigator.clipboard.writeText(text);
      } catch (e) {
        console.error(e);
      }
    }
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: "1.5rem", height: "100%" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }, children: TOOLS.map((tool) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "div",
        {
          className: "glass-card",
          style: {
            padding: "1rem",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
            border: selectedTool?.feature === tool.feature ? "2px solid var(--color-rose)" : "transparent"
          },
          onClick: () => selectTool(tool),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { style: { fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--color-wine-deep)", margin: 0 }, children: tool.title }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.8rem", color: "rgba(113,57,77,0.6)", margin: 0 }, children: tool.desc })
          ]
        },
        tool.feature
      )) }),
      selectedTool && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: "1rem" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { style: { fontFamily: "var(--font-display)", fontSize: "1.25rem", color: "var(--color-wine-deep)", margin: 0 }, children: selectedTool.title }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.85rem", color: "rgba(113,57,77,0.5)", margin: 0 }, children: selectedTool.desc }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: "0.75rem", flexWrap: "wrap" }, children: [
          selectedTool.inputs.map((input) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: "0.35rem", minWidth: "150px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { style: { fontSize: "0.75rem", color: "rgba(113,57,77,0.6)", fontFamily: "var(--font-sans)" }, children: input.label }),
            input.type === "select" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "select",
              {
                value: inputValues[input.key] ?? "",
                onChange: (e) => setInput(input.key, e.target.value),
                style: { width: "100%", padding: "0.75rem 1rem", borderRadius: "1rem", border: "1.5px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", background: "white" },
                children: input.options.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: opt, children: opt }, opt))
              }
            ) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                type: input.type,
                value: inputValues[input.key] ?? input.defaultValue ?? "",
                onChange: (e) => setInput(input.key, e.target.value),
                placeholder: input.placeholder,
                style: { width: "100%", padding: "0.75rem 1rem", borderRadius: "1rem", border: "1.5px solid var(--color-blush)", outline: "none", fontFamily: "var(--font-sans)", fontSize: "0.875rem", background: "white" }
              }
            )
          ] }, input.key)),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: handleGenerate, disabled: generating, className: "btn-primary", style: { alignSelf: "flex-start", padding: "0.625rem 1.5rem", fontFamily: "var(--font-sans)" }, children: generating ? "Thinking..." : "Generate" })
        ] })
      ] }),
      generateError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { padding: "0.75rem 1rem", borderRadius: "1rem", background: "var(--color-blush-light)", border: "1px solid var(--color-blush)", color: "rgba(113,57,77,0.8)", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }, children: generateError }),
      result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginTop: "0.5rem" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "glass-card", style: { padding: "1.25rem", marginBottom: "0.75rem" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { whiteSpace: "pre-wrap", fontSize: "0.9rem", color: "rgba(113,57,77,0.9)", fontFamily: "var(--font-sans)", lineHeight: 1.6, margin: 0 }, children: result.text }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: "0.5rem" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: () => handleCopy(result.text), className: "btn-ghost", children: "Copy" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: handleGenerate, disabled: generating, className: "btn-primary", children: "Regenerate" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginTop: "2rem" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { style: { fontFamily: "var(--font-display)", fontSize: "1.25rem", color: "var(--color-wine-deep)", margin: "0 0 1rem" }, children: "Saved by AI" }),
        savedLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { color: "rgba(113,57,77,0.4)", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }, children: "Loading..." }) : savedContent.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { color: "rgba(113,57,77,0.4)", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }, children: "Nothing saved yet." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: "0.75rem" }, children: savedContent.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass-card", style: { padding: "1rem" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.8rem", color: "rgba(113,57,77,0.5)", fontFamily: "var(--font-sans)", margin: "0 0 0.25rem" }, children: item.content_type }),
          item.title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--color-wine-deep)", margin: 0 }, children: item.title }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.75rem", color: "rgba(113,57,77,0.4)", margin: "0.25rem 0 0.5rem" }, children: item.date || "" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: () => setOpenId(openId === item.id ? null : item.id), className: "btn-ghost", style: { padding: "0.4rem 0.9rem", fontSize: "0.75rem", fontFamily: "var(--font-sans)" }, children: openId === item.id ? "Hide preview" : "Show preview" }),
          openId === item.id && item.content && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { whiteSpace: "pre-wrap", fontSize: "0.85rem", color: "rgba(113,57,77,0.7)", fontFamily: "var(--font-sans)", marginTop: "0.5rem" }, children: item.content })
        ] }, item.id || item.content_type + item.title)) })
      ] })
    ] });
  }
  function InsightsTab() {
    const [insights, setInsights] = (0, import_react.useState)([]);
    const [loading, setLoading] = (0, import_react.useState)(true);
    const [error, setError] = (0, import_react.useState)(null);
    (0, import_react.useEffect)(() => {
      async function load() {
        try {
          setLoading(true);
          const res = await fetch(`${API}/ai/insights`, { headers: headers() });
          const data = await res.json();
          setInsights(Array.isArray(data.data) ? data.data : []);
        } catch (e) {
          setError("Failed to load insights. Please try again.");
        } finally {
          setLoading(false);
        }
      }
      load();
    }, []);
    async function dismissInsight(id) {
      try {
        const res = await fetch(`${API}/ai/insights/${id}/dismiss`, {
          method: "POST",
          headers: headers()
        });
        const data = await res.json();
        if (!data.success) {
          setError(data.message || "Failed to dismiss.");
          return;
        }
        setInsights((prev) => prev.filter((i) => i.id !== id));
      } catch (e) {
        setError("Failed to dismiss insight.");
      }
    }
    const readableLabel = (type) => String(type).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    if (loading) {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { color: "rgba(113,57,77,0.4)", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }, children: "Loading..." });
    }
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: "1rem" }, children: [
      error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { color: "#C04570", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }, children: error }),
      insights.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { color: "rgba(113,57,77,0.4)", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }, children: "Nothing noticed yet. Insights appear after you use mood, conflict or love-language tools." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: "0.75rem" }, children: insights.map((insight) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass-card", style: { padding: "1rem" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.75rem", color: "#D66588", fontFamily: "var(--font-sans)", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 0.5rem" }, children: readableLabel(insight.insight_type) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { whiteSpace: "pre-wrap", fontSize: "0.9rem", color: "rgba(113,57,77,0.9)", fontFamily: "var(--font-sans)", lineHeight: 1.6, margin: "0 0 0.5rem" }, children: insight.content }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.75rem", color: "rgba(113,57,77,0.4)", margin: 0 }, children: insight.date || "" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: () => dismissInsight(insight.id), className: "btn-ghost", style: { marginTop: "0.5rem", fontSize: "0.75rem", fontFamily: "var(--font-sans)" }, children: "Dismiss" })
      ] }, insight.id)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.75rem", color: "rgba(113,57,77,0.4)", fontStyle: "italic", fontFamily: "var(--font-sans)", marginTop: "1rem" }, children: "These are gentle observations from what you've logged, not diagnoses." })
    ] });
  }
  function PermissionsTab({ permissions, setPermissions }) {
    const [saving, setSaving] = (0, import_react.useState)(false);
    const [saveError, setSaveError] = (0, import_react.useState)(null);
    const FEATURES = [
      { key: "feature_journal", label: "Journal", desc: "Save and review journal entries." },
      { key: "feature_insights", label: "Insights", desc: "Receive gentle observations." },
      { key: "feature_conflict_analysis", label: "Conflict Analysis", desc: "Identify patterns in disagreements." },
      { key: "feature_love_language", label: "Love Language", desc: "Understand how you express love." },
      { key: "feature_conversation_starters", label: "Conversation Starters", desc: "Get ideas for what to talk about." },
      { key: "feature_daily_needs", label: "Daily Needs", desc: "Track day-to-day needs." },
      { key: "feature_gift_planner", label: "Gift Planner", desc: "Plan gifts within your budget." },
      { key: "feature_date_planner", label: "Date Planner", desc: "Plan outings together." },
      { key: "feature_memory_search", label: "Memory Search", desc: "Search shared memories." },
      { key: "feature_letter_writer", label: "Letter Writer", desc: "Write heartfelt letters." },
      { key: "feature_mood_analyzer", label: "Mood Analyzer", desc: "Understand your moods." },
      { key: "feature_anniversary_planner", label: "Anniversary Planner", desc: "Celebrate milestones." },
      { key: "feature_trivia_generator", label: "Trivia Generator", desc: "Test how well you know each other." },
      { key: "feature_predictions", label: "Predictions", desc: "See what's ahead." },
      { key: "feature_year_review", label: "Year Review", desc: "Review your year together." }
    ];
    async function toggleFeature(key, value) {
      const next = { ...permissions, [key]: value };
      setPermissions(next);
      setSaveError(null);
      setSaving(true);
      try {
        const res = await fetch(`${API}/ai/permissions`, {
          method: "PATCH",
          headers: headers(),
          body: JSON.stringify({ [key]: value })
        });
        const data = await res.json();
        if (!data.success) {
          setPermissions(permissions);
          setSaveError(data.message || "Failed to update permission.");
        }
      } catch (e) {
        setPermissions(permissions);
        setSaveError("Failed to update permission.");
      } finally {
        setSaving(false);
      }
    }
    async function toggleMaster(value) {
      const next = { ...permissions, ai_enabled: value };
      setPermissions(next);
      setSaveError(null);
      setSaving(true);
      try {
        const res = await fetch(`${API}/ai/permissions`, {
          method: "PATCH",
          headers: headers(),
          body: JSON.stringify({ ai_enabled: value })
        });
        const data = await res.json();
        if (!data.success) {
          setPermissions(permissions);
          setSaveError(data.message || "Failed to update permission.");
        }
      } catch (e) {
        setPermissions(permissions);
        setSaveError("Failed to update permission.");
      } finally {
        setSaving(false);
      }
    }
    const aiEnabled = permissions?.ai_enabled ?? false;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: "1.25rem" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.85rem", color: "rgba(113,57,77,0.5)", fontFamily: "var(--font-sans)", lineHeight: 1.5 }, children: "AI only sees what you allow here. You can turn anything off anytime." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", borderRadius: "1rem", background: "var(--color-blush-light)", border: "1px solid var(--color-blush)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: "0.85rem", color: "rgba(113,57,77,0.8)", fontFamily: "var(--font-sans)" }, children: "Enable AI" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "div",
          {
            style: {
              position: "relative",
              width: "44px",
              height: "24px",
              borderRadius: "12px",
              background: aiEnabled ? ROSE : "var(--color-blush)",
              display: "flex",
              alignItems: "center",
              padding: "2px",
              cursor: "pointer",
              transition: "background 0.2s"
            },
            onClick: () => toggleMaster(!aiEnabled),
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "div",
              {
                style: {
                  width: "20px",
                  height: "20px",
                  borderRadius: "10px",
                  background: "white",
                  transform: `translateX(${aiEnabled ? 20 : 0}px)`,
                  transition: "transform 0.2s"
                }
              }
            )
          }
        )
      ] }),
      saveError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { color: "#C04570", fontSize: "0.85rem", fontFamily: "var(--font-sans)" }, children: saveError }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: "0.5rem" }, children: FEATURES.map((f) => {
        const val = permissions?.[f.key] ?? false;
        const disabled = !aiEnabled;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            style: { display: "flex", alignItems: "center", gap: "0.75rem", opacity: disabled ? 0.5 : 1 },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: "0.85rem", color: disabled ? "rgba(113,57,77,0.3)" : "rgba(113,57,77,0.8)", fontFamily: "var(--font-sans)", flex: 1 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 500 }, children: f.label }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: "0.75rem", marginTop: "0.1rem" }, children: f.desc })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "div",
                {
                  style: {
                    position: "relative",
                    width: "44px",
                    height: "24px",
                    borderRadius: "12px",
                    background: val ? ROSE : "var(--color-blush)",
                    display: "flex",
                    alignItems: "center",
                    padding: "2px",
                    cursor: disabled ? "not-allowed" : "pointer",
                    opacity: disabled ? 0.6 : 1,
                    transition: "background 0.2s"
                  },
                  onClick: () => !disabled && toggleFeature(f.key, !val),
                  children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "div",
                    {
                      style: {
                        width: "20px",
                        height: "20px",
                        borderRadius: "10px",
                        background: "white",
                        transform: `translateX(${val ? 20 : 0}px)`,
                        transition: "transform 0.2s"
                      }
                    }
                  )
                }
              )
            ]
          },
          f.key
        );
      }) })
    ] });
  }
  function AI() {
    const [activeTab, setActiveTab] = (0, import_react.useState)("chat");
    const [permissions, setPermissions] = (0, import_react.useState)(null);
    const [permissionsLoaded, setPermissionsLoaded] = (0, import_react.useState)(false);
    const [permissionsError, setPermissionsError] = (0, import_react.useState)(null);
    const hour = (/* @__PURE__ */ new Date()).getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    async function loadPermissions() {
      try {
        const res = await fetch(`${API}/ai/permissions`, { headers: headers() });
        const data = await res.json();
        if (data.data) {
          setPermissions(data.data);
          setPermissionsError(null);
        } else {
          setPermissions(null);
          setPermissionsError("Couldn't load permissions");
        }
      } catch (e) {
        setPermissions(null);
        setPermissionsError("Couldn't load permissions");
      } finally {
        setPermissionsLoaded(true);
      }
    }
    (0, import_react.useEffect)(() => {
      loadPermissions();
    }, []);
    const aiDisabled = permissions?.ai_enabled === false;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { minHeight: "100vh" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 2rem", borderBottom: "1px solid rgba(255,212,224,0.4)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "section-eyebrow", children: greeting }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", { style: { fontFamily: "var(--font-display)", fontSize: "1.75rem", color: "var(--color-wine-deep)", margin: 0 }, children: [
            "Our AI ",
            "\u2728"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.8rem", color: "rgba(113,57,77,0.4)", fontStyle: "italic", margin: "0.25rem 0 0" }, children: "Gentle, private, only with your permission." })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "0.75rem" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { textAlign: "right" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { style: { fontSize: "0.75rem", color: "rgba(113,57,77,0.5)", margin: 0 }, children: [
              "Our World ",
              "\u2665"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.7rem", color: "rgba(113,57,77,0.3)", margin: 0 }, children: "Private & just for us" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { width: "2.5rem", height: "2.5rem", borderRadius: "0.75rem", background: ROSE, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 600, fontSize: "0.875rem" }, children: "A" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", gap: "0.5rem", padding: "1.25rem 2rem", borderBottom: "1px solid rgba(255,212,224,0.2)" }, children: TABS.map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          onClick: () => setActiveTab(tab.id),
          style: {
            padding: "0.5rem 1.25rem",
            borderRadius: "2rem",
            border: activeTab === tab.id ? "none" : "1px solid var(--color-blush)",
            background: activeTab === tab.id ? ROSE : "transparent",
            color: activeTab === tab.id ? "white" : "rgba(113,57,77,0.6)",
            fontFamily: "var(--font-sans)",
            fontSize: "0.8rem",
            cursor: "pointer",
            fontWeight: activeTab === tab.id ? 500 : 400
          },
          children: tab.label
        },
        tab.id
      )) }),
      aiDisabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { margin: "0 2rem 1rem", padding: "1rem 1.25rem", borderRadius: "1rem", background: "var(--color-blush-light)", border: "1px solid var(--color-blush)", display: "flex", alignItems: "center", gap: "1rem" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.9rem", color: "rgba(113,57,77,0.8)", fontFamily: "var(--font-sans)", margin: 0 }, children: "AI is turned off. Enable it in the Permissions tab." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: () => setActiveTab("permissions"), className: "btn-primary", children: "Open Permissions" })
      ] }),
      permissionsLoaded && !permissions && !aiDisabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { margin: "0 2rem 1rem", padding: "1rem 1.25rem", borderRadius: "1rem", background: "var(--color-blush-light)", border: "1px solid var(--color-blush)", display: "flex", alignItems: "center", gap: "1rem" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "0.9rem", color: "rgba(113,57,77,0.8)", fontFamily: "var(--font-sans)", margin: 0 }, children: "Couldn't load permissions" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { onClick: loadPermissions, className: "btn-ghost", children: "Retry" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { padding: "2rem" }, children: [
        activeTab === "chat" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatTab, {}),
        activeTab === "tools" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolsTab, {}),
        activeTab === "insights" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightsTab, {}),
        activeTab === "permissions" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PermissionsTab, { permissions, setPermissions })
      ] })
    ] });
  }
})();
/*! Bundled license information:

react/cjs/react.development.js:
  (**
   * @license React
   * react.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.development.js:
  (**
   * @license React
   * react-jsx-runtime.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
