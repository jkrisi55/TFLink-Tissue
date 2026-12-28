webix.ready(function () {
  var dtable = new webix.ui({
    container: "browsetable",
    id: "dtable",
    view: "datatable",
    css: "",
    hidden: true,
    columns: [
      {
        id: "protein_name",
        map: "#data0#",
        header: [
          "Name",
          {
            content: "textFilter",
          },
        ],
        width: 150,
      },
      {
        id: "uniprot_id",
        map: "#data1#",
        header: [
          "Uniprot ID",
          {
            content: "textFilter",
          },
        ],
        width: 150,
      },
      {
        id: "ncbi_gene_id",
        map: "#data2#",
        header: [
          "NCBI Gene ID",
          {
            content: "textFilter",
          },
        ],
        width: 150,
      },
      {
        id: "function",
        map: "#data3#",
        header: [
          "Function",
          {
            content: "selectFilter",
          },
        ],
        width: 250,
      },
      {
        id: "ss_evidence",
        map: "#data4#",
        header: [
          "Small-scale evidence",
          {
            content: "selectFilter",
          },
        ],
        width: 165,
      },
      {
        id: "number_of_interactions",
        map: "#data5#",
        header: ["Number of interactions"],
        adjust: "header",
        sort: "int"
      },
    ],
    resizeColumn: true,
    datatype: "csv",
    autoheight: true,
    autowidth: true,
    pager: {
      css: "",
      template:
        "{common.first()} {common.prev()} {common.pages()} {common.next()} {common.last()}",
      container: "paging_here",
      size: 25,
      group: 5,
    },
    hover: "browse_row_hover",
    on: {
      onItemClick: function (id, e, trg) {
        var item = dtable.getItem(id.row);
        window.open(
          item.protein_url ||
            "/browse/" + item.uniprot_id.toLowerCase() + "/"
        );
      },
    },
  });
  webix.extend($$("dtable"), webix.ProgressBar);
  var species_select = [
    {
      view: "label",
      label: "Select an organism:",
    },
    {
      view: "select",
      css: "browse-select",
      name: "species",
      options: "data/spec_list.json",
    },
  ];
  var species_select_form = new webix.ui({
    css: "",
    container: "species_select_div",
    id: "species_select_form",
    view: "form",
    scroll: false,
    width: 300,
    elements: species_select,
  });
  var species_control = $$("species_select_form").elements["species"];
  var tissues_by_species = {
    Homo_sapiens: [
      {id: "Bone", value: "Bone"},
      {id: "Liver", value: "Liver"},
      {id: "Blood", value: "Blood"},
    ],
    Mus_musculus: [
      {id: "Bone", value: "Bone"},
      {id: "Liver", value: "Liver"},
    ],
  };
  var tissue_select = null;
  if (document.getElementById("tissue_select_div")) {
    new webix.ui({
      css: "",
      container: "tissue_select_div",
      id: "tissue_select_form",
      view: "form",
      scroll: false,
      width: 300,
      elements: [
        {
          view: "label",
          label: "Select tissue:",
        },
        {
          view: "select",
          css: "browse-select",
          name: "tissue",
          value: "select-tissue",
          disabled: true,
          options: [{id: "select-tissue", value: "Select tissue"}],
        },
      ],
    });
    tissue_select = $$("tissue_select_form").elements["tissue"];
    tissue_select.attachEvent("onChange", function (newv) {
      var species = species_control.getValue().replace(/\s+/g, "_");
      var tissue_data =
        species === "Homo_sapiens" && newv === "Bone"
          ? window.browseTissueData
          : null;
      dtable.clearAll();
      if (!tissue_data || !tissue_data.length) {
        dtable.hide();
        return;
      }
      dtable.parse(tissue_data, "json");
      dtable.show();
      dtable.refresh();
    });
  }
  species_control.attachEvent("onChange", function (newv) {
    if (tissue_select) {
      var species_id = (newv || "").replace(/\s+/g, "_");
      var available_tissues = tissues_by_species[species_id] || [];
      var tissue_options = [
        {id: "select-tissue", value: "Select tissue"},
      ].concat(available_tissues);
      tissue_select.define("options", tissue_options);
      tissue_select.refresh();
      tissue_select.setValue("select-tissue");
      if (available_tissues.length) {
        tissue_select.enable();
      } else {
        tissue_select.disable();
      }
      dtable.clearAll();
      dtable.hide();
      return;
    }
    if (!newv || newv === "select-organism") {
      dtable.clearAll();
      dtable.hide();
      return;
    }
    $$("dtable").showProgress({
      type: "bottom",
      delay: 3000,
      hide: true,
    });
    dtable.clearAll();
    dtable.load("data/browse_tables/" + newv + "_browse.csv", "csv");
    $$("dtable").show();
    $$("dtable").refresh();
  });
});
