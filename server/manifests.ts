import type { ComponentManifest } from '../src/manifest/types.js';

// Atoms
import { COMPONENT_MANIFEST as Avatar } from '../src/components/atoms/Avatar/Avatar.manifest.js';
import { COMPONENT_MANIFEST as Badge } from '../src/components/atoms/Badge/Badge.manifest.js';
import { COMPONENT_MANIFEST as Button } from '../src/components/atoms/Button/Button.manifest.js';
import { COMPONENT_MANIFEST as ButtonGroup } from '../src/components/atoms/ButtonGroup/ButtonGroup.manifest.js';
import { COMPONENT_MANIFEST as Checkbox } from '../src/components/atoms/Checkbox/Checkbox.manifest.js';
import { COMPONENT_MANIFEST as Chip } from '../src/components/atoms/Chip/Chip.manifest.js';
import { COMPONENT_MANIFEST as CodeBlock } from '../src/components/atoms/CodeBlock/CodeBlock.manifest.js';
import { COMPONENT_MANIFEST as ColorPicker } from '../src/components/atoms/ColorPicker/ColorPicker.manifest.js';
import { COMPONENT_MANIFEST as ColorSwatch } from '../src/components/atoms/ColorSwatch/ColorSwatch.manifest.js';
import { COMPONENT_MANIFEST as Combobox } from '../src/components/atoms/Combobox/Combobox.manifest.js';
import { COMPONENT_MANIFEST as Divider } from '../src/components/atoms/Divider/Divider.manifest.js';
import { COMPONENT_MANIFEST as Icon } from '../src/components/atoms/Icon/Icon.manifest.js';
import { COMPONENT_MANIFEST as Input } from '../src/components/atoms/Input/Input.manifest.js';
import { COMPONENT_MANIFEST as NavLink } from '../src/components/atoms/NavLink/NavLink.manifest.js';
import { COMPONENT_MANIFEST as Progress } from '../src/components/atoms/Progress/Progress.manifest.js';
import { COMPONENT_MANIFEST as Radio } from '../src/components/atoms/Radio/Radio.manifest.js';
import { COMPONENT_MANIFEST as Row } from '../src/components/atoms/Row/Row.manifest.js';
import { COMPONENT_MANIFEST as SegmentedControl } from '../src/components/atoms/SegmentedControl/SegmentedControl.manifest.js';
import { COMPONENT_MANIFEST as Select } from '../src/components/atoms/Select/Select.manifest.js';
import { COMPONENT_MANIFEST as Slider } from '../src/components/atoms/Slider/Slider.manifest.js';
import { COMPONENT_MANIFEST as Spinner } from '../src/components/atoms/Spinner/Spinner.manifest.js';
import { COMPONENT_MANIFEST as SplitButton } from '../src/components/atoms/SplitButton/SplitButton.manifest.js';
import { COMPONENT_MANIFEST as Stack } from '../src/components/atoms/Stack/Stack.manifest.js';
import { COMPONENT_MANIFEST as Table } from '../src/components/atoms/Table/Table.manifest.js';
import { COMPONENT_MANIFEST as Tag } from '../src/components/atoms/Tag/Tag.manifest.js';
import { COMPONENT_MANIFEST as Text } from '../src/components/atoms/Text/Text.manifest.js';
import { COMPONENT_MANIFEST as Textarea } from '../src/components/atoms/Textarea/Textarea.manifest.js';
import { COMPONENT_MANIFEST as Toggle } from '../src/components/atoms/Toggle/Toggle.manifest.js';
import { COMPONENT_MANIFEST as Tooltip } from '../src/components/atoms/Tooltip/Tooltip.manifest.js';

// Molecules
import { COMPONENT_MANIFEST as Alert } from '../src/components/molecules/Alert/Alert.manifest.js';
import { COMPONENT_MANIFEST as Breadcrumb } from '../src/components/molecules/Breadcrumb/Breadcrumb.manifest.js';
import { COMPONENT_MANIFEST as Card } from '../src/components/molecules/Card/Card.manifest.js';
import { COMPONENT_MANIFEST as Collapsible } from '../src/components/molecules/Collapsible/Collapsible.manifest.js';
import { COMPONENT_MANIFEST as CommandPalette } from '../src/components/molecules/CommandPalette/CommandPalette.manifest.js';
import { COMPONENT_MANIFEST as DataTable } from '../src/components/molecules/DataTable/DataTable.manifest.js';
import { COMPONENT_MANIFEST as DatePicker } from '../src/components/molecules/DatePicker/DatePicker.manifest.js';
import { COMPONENT_MANIFEST as DateRangePicker } from '../src/components/molecules/DateRangePicker/DateRangePicker.manifest.js';
import { COMPONENT_MANIFEST as EmptyState } from '../src/components/molecules/EmptyState/EmptyState.manifest.js';
import { COMPONENT_MANIFEST as FileUpload } from '../src/components/molecules/FileUpload/FileUpload.manifest.js';
import { COMPONENT_MANIFEST as FilterDateRange } from '../src/components/molecules/FilterDateRange/FilterDateRange.manifest.js';
import { COMPONENT_MANIFEST as FilterMultiSelect } from '../src/components/molecules/FilterMultiSelect/FilterMultiSelect.manifest.js';
import { COMPONENT_MANIFEST as FilterSearch } from '../src/components/molecules/FilterSearch/FilterSearch.manifest.js';
import { COMPONENT_MANIFEST as FilterSelect } from '../src/components/molecules/FilterSelect/FilterSelect.manifest.js';
import { COMPONENT_MANIFEST as FormField } from '../src/components/molecules/FormField/FormField.manifest.js';
import { COMPONENT_MANIFEST as Menu } from '../src/components/molecules/Menu/Menu.manifest.js';
import { COMPONENT_MANIFEST as MultiSelect } from '../src/components/molecules/MultiSelect/MultiSelect.manifest.js';
import { COMPONENT_MANIFEST as NavMenu } from '../src/components/molecules/NavMenu/NavMenu.manifest.js';
import { COMPONENT_MANIFEST as PageHeader } from '../src/components/molecules/PageHeader/PageHeader.manifest.js';
import { COMPONENT_MANIFEST as PageLayout } from '../src/components/molecules/PageLayout/PageLayout.manifest.js';
import { COMPONENT_MANIFEST as SearchInput } from '../src/components/molecules/SearchInput/SearchInput.manifest.js';
import { COMPONENT_MANIFEST as Skeleton } from '../src/components/molecules/Skeleton/Skeleton.manifest.js';
import { COMPONENT_MANIFEST as Stepper } from '../src/components/molecules/Stepper/Stepper.manifest.js';
import { COMPONENT_MANIFEST as Tabs } from '../src/components/molecules/Tabs/Tabs.manifest.js';
import { COMPONENT_MANIFEST as Timeline } from '../src/components/molecules/Timeline/Timeline.manifest.js';
import { COMPONENT_MANIFEST as Toast } from '../src/components/molecules/Toast/Toast.manifest.js';

// Charts
import { COMPONENT_MANIFEST as AreaChart } from '../src/components/charts/AreaChart/AreaChart.manifest.js';
import { COMPONENT_MANIFEST as BarChart } from '../src/components/charts/BarChart/BarChart.manifest.js';
import { COMPONENT_MANIFEST as DonutChart } from '../src/components/charts/DonutChart/DonutChart.manifest.js';
import { COMPONENT_MANIFEST as SparkLine } from '../src/components/charts/SparkLine/SparkLine.manifest.js';

/** Every manifest as written by hand. Serve ALL_MANIFESTS from registry.ts instead. */
export const SOURCE_MANIFESTS: readonly ComponentManifest[] = [
  // Atoms
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Checkbox,
  Chip,
  CodeBlock,
  ColorPicker,
  ColorSwatch,
  Combobox,
  Divider,
  Icon,
  Input,
  NavLink,
  Progress,
  Radio,
  Row,
  SegmentedControl,
  Select,
  Slider,
  Spinner,
  SplitButton,
  Stack,
  Table,
  Tag,
  Text,
  Textarea,
  Toggle,
  Tooltip,
  // Molecules
  Alert,
  Breadcrumb,
  Card,
  Collapsible,
  CommandPalette,
  DataTable,
  DatePicker,
  DateRangePicker,
  EmptyState,
  FileUpload,
  FilterDateRange,
  FilterMultiSelect,
  FilterSearch,
  FilterSelect,
  FormField,
  Menu,
  MultiSelect,
  NavMenu,
  PageHeader,
  PageLayout,
  SearchInput,
  Skeleton,
  Stepper,
  Tabs,
  Timeline,
  Toast,
  // Charts
  AreaChart,
  BarChart,
  DonutChart,
  SparkLine,
];
