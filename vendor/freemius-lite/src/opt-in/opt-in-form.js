import React from "react";
import { createRoot } from 'react-dom/client';

import OptInModalFreemius from "../components/OptInModal/OptInModalFreemius";
import OptInFromFreemius from "../components/OptInForm/OptInFromFreemius";
import InitializeActivation from "../components/OptInModal/InitializeActivation";

const bsdkOptInFormHandler = (prefix) => {
  const dom = document.getElementById(`${prefix}OptInForm`);

  if (dom) {
    const dataset = { ...dom.dataset } || {};

    const params = getQueryParams();
    if (params?.fs_action == `${dataset.slug}_activate_new` || params?.fs_action == `${dataset.slug}_skip_activation`) {
      createRoot(dom).render(<InitializeActivation info={params} {...dataset} />);
    } else {
      Object.keys(dom.dataset).map((key) => delete dom.dataset[key]);
      createRoot(dom).render(<OptInFromFreemius prefix={prefix} {...dataset} />);
    }

  }


  const modalDom = document.getElementById(`${prefix}OptInModal`);

  if (modalDom) {
    const dataset = { ...modalDom.dataset } || {};
    Object.keys(modalDom.dataset).map((key) => delete modalDom.dataset[key]);

    const params = getQueryParams();


    if (params?.fs_action == `${dataset.slug}_activate_new` || params?.fs_action == `${dataset.slug}_skip_activation`) {
      createRoot(modalDom).render(<InitializeActivation info={params} {...dataset} />);
    } else {
      createRoot(modalDom).render(<OptInModalFreemius prefix={prefix} {...dataset} />);
    }
  }
};

window.bsdkOptInFormHandler = bsdkOptInFormHandler;

export function getQueryParams(url = window.location.href) {
  const queryParams = {};
  const queryString = url.split("?")[1];

  if (queryString) {
    const paramPairs = queryString.split("&");

    paramPairs.forEach((pair) => {
      const [key, value] = pair.split("=");
      const decodedKey = decodeURIComponent(key);
      const decodedValue = decodeURIComponent(value);

      queryParams[decodedKey] = decodedKey.includes("is") || decodedKey === "pending_activation" ? (decodedValue == "1" ? true : false) : decodedValue;
    });
  }

  return queryParams;
}
