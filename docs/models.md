# How the skulls were made

The eight GLBs in [models/web](../models/web) are the finished teaching models. The atlas loads them directly. You can run the site and rebuild the viewer without Blender, Python or Tripo.

Each skull began as a generated Tripo mesh. The reconstruction process reshaped the jaw, opened the cranial base, adjusted proportions in Blender and baked surface shading into vertex colors. In the browser, Three.js adds studio light and fine surface texture. The brain illustrations are separate interpretive drawings. They do not show the preserved brain of a fossil individual.

## Reading the evidence

Select **Fossil evidence** beside the species facts. The panel names the reference material, describes the comparison and explains where a reconstruction is uncertain. The evidence differs between species. A comparison with a surface profile gives different information from a published ratio or a written description.

- [data.js](../data.js) includes the eight evidence entries, measurements, specimen links and source notes.
- [fit.json](../source/comparison/fit.json) holds the adjustment values used for the last Blender pass.
- [outcomes.json](../source/comparison/outcomes.json), [previous.json](../source/comparison/previous.json) and [revised.json](../source/comparison/revised.json) record comparisons between releases in normalized model coordinates. Some measurements were used to shape the models, so agreement on those measurements is not independent validation.

The meshes lack a calibrated physical scale. Their simplified hollows give the opening at the base depth. The shape of individual teeth, sutures and internal structures is approximate. Do not use the models to measure brain capacity, diagnose a condition or identify an unknown fossil.

## Replacing a skull

1. Preview a self-contained GLB in **Layers → Model & illustration**. Imported files stay in the current tab. The loader supports plain GLB and Meshopt compression.
2. To ship the model, update its file in `models/web/` and its entry in [models/catalog.js](../models/catalog.js). Keep the node name consistent with the scientific name. The viewer uses Y up and the face toward positive Z.
3. Check the initial rotation, jaw position and all eleven landmark locations. The positions refer to a particular mesh. Reposition them on the new surface before publishing.
4. Review the text and illustrations against the new model. Run `npm test` and the browser checks described in the [README](../README.md).

## Optional reconstruction workflow

The Python and Blender scripts document the original process for these eight specific meshes. The original Tripo files, research downloads and previous intermediate geometry are **external inputs**. A fresh clone includes the ready-to-use models and the scripts. Reproducing the sculpting steps requires the original inputs, with their original vertex coordinates and orientation. Use a separate working copy because baking replaces the website GLBs and landmark data.

For the core workflow, use Python 3.12, the dependencies in [requirements.txt](../source/requirements.txt) and Blender on the command line. Place the original GLBs directly under `models/` using the filenames from `models/web/`. Run from the repository root with a fresh `tmp/meshes/` cache.

```sh
python3 -m pip install -r source/requirements.txt
python3 source/inspect_skulls.py
DENSE_ONLY=1 python3 source/restore.py
blender --background --factory-startup --python-exit-code 1 --python source/sculpt_blender.py
blender --background --factory-startup --python-exit-code 1 --python source/audit_blender.py
blender --background --factory-startup --python-exit-code 1 --python source/fossil_blender.py
python3 source/reduce_studio.py
python3 source/bake.py
python3 source/landmarks.py
python3 source/fit_results.py
blender --background --factory-startup --python-exit-code 1 --python source/studio.py
python3 source/audit.py tmp/meshes tmp/metrics.json
```

The editable scenes and uncompressed exports go into `output/`. Inspect the vertex colors in Blender's Material Preview. Changing the mesh or starting orientation also requires updating the per-species parameters and landmark picks in the scripts.

## Research inputs for the optional reference analysis

The saved fit controls suffice for the core workflow. To examine their derivation, see [fossil_profiles.py](../source/fossil_profiles.py), [compare_fossil.py](../source/compare_fossil.py) and [ref_fit.py](../source/ref_fit.py). This analysis additionally uses `trimesh`, `openpyxl` and the previous release’s intermediate geometries in `tmp/ct/previous/`.

- [Strait’s model archive](https://zenodo.org/records/6658313) supplies the node sets for AL 444-2 and Sts 5. The analysis uses the node blocks of `AL4442_M2.txt` and `Sts5_M2.txt`, with the second saved as `Sts5-nodes.txt` under `tmp/ct/`.
- [Profico and colleagues](https://zenodo.org/records/4978480) supply the `SCP1.mesh.ply` surface used for comparison.
- [Baab and colleagues](https://www.nature.com/articles/s41467-025-66381-9) supply the supplementary landmark workbook used as `tmp/ct/baab.xlsx`.
- [Ponce de León and colleagues](https://osf.io/9k4zm/) supply endocast landmark data. The workflow uses the ratio of vertical to longitudinal span as a rough guide to the simplified hollow.

The teaching models have never been aligned directly to raw CT voxels. The research sources remain separate from the distributed meshes. Consult each source for its terms and scientific context.
